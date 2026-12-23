"""Local catalog server with persistent component creation and deletion."""
import json
import os
import tempfile
import threading
import uuid
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

# 起動時の作業ディレクトリに関係なく、このファイルと同じ場所を配信・保存の基準にする。
ROOT = Path(__file__).resolve().parent
# 複数のリクエストによる更新の取りこぼしを防ぐ。読み込みから保存まで同じロックで保護する。
LOCK = threading.Lock()


# 一覧の書き込み途中で失敗しても元のJSONが読めるよう、同じディレクトリの一時ファイルを完成後に置き換える。
def write_catalog(catalog):
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(mode='w', dir=ROOT, delete=False, encoding='utf-8') as temp:
            temp_path = Path(temp.name)
            json.dump(catalog, temp, ensure_ascii=False, indent=2)
            temp.write('\n')
        os.replace(temp_path, ROOT / 'catalog.json')
    except Exception:
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)
        raise


class Handler(SimpleHTTPRequestHandler):
    # Origin がある場合だけリクエスト先と照合する。ユーザー認証を行う処理ではない。
    def request_from_catalog(self):
        origin = self.headers.get('Origin')
        return not origin or origin == f'http://{self.headers.get("Host")}'

    # 追加フォームのJSONを受け取り、部品のソースと一覧の両方を保存する。
    def do_POST(self):
        if self.path != '/api/components':
            self.send_error(404)
            return
        if not self.request_from_catalog():
            self.respond(403, {'error': 'この画面から保存してください。'})
            return
        try:
            # 本文の読み込み前にバイト数を制限する。コード以外の項目も含んだリクエスト全体が対象。
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size <= 2_000_000:
                raise ValueError('コードは合計2MB以内で入力してください。')
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError('入力形式を確認してください。')
            fields = (
                'name', 'purpose', 'category', 'concept', 'html', 'css', 'js', 'react',
                'source_url', 'license', 'usage', 'behavior'
            )
            if any(not isinstance(data.get(key, ''), str) for key in fields):
                raise ValueError('入力は文字列で指定してください。')
            if not data.get('name', '').strip() or not data.get('html', '').strip():
                raise ValueError('部品名とHTMLを入力してください。')
            with LOCK:
                catalog = json.loads((ROOT / 'catalog.json').read_text(encoding='utf-8'))
                category = data.get('category', '').strip() or 'uncategorized'
                categories = {entry['id'] for entry in catalog.get('categories', [])}
                if category != 'uncategorized' and category not in categories:
                    raise ValueError('一覧から機能カテゴリを選んでください。')
                # ファイル名はサーバー側で生成するため、同じ表示名でも別の部品として保存できる。
                slug = 'custom-' + uuid.uuid4().hex[:12]
                component = {
                    'id': slug, 'name': data['name'].strip()[:200],
                    'purpose': data.get('purpose', '').strip() or '用途を追加してください。',
                    'category': category,
                    'html_path': f'components/{slug}.html',
                    'css_path': f'components/{slug}.css',
                    'js_path': f'components/{slug}.js',
                    'preview_path': f'index.html#{slug}',
                    'usage': data.get('usage', '').strip()
                    or 'HTML・CSS・JSを確認し、アプリの構成に合わせて組み込む。',
                    'behavior': data.get('behavior', '').strip()
                    or '貼り付けたコードのサンプル。利用前に動作を確認してください。',
                    'dependencies': [], 'source_url': data.get('source_url', '').strip(),
                    'license': data.get('license', '').strip(), 'origin': 'ユーザーが追加したコード'
                }
                # Rails版と同じく、空欄は属性なしとして扱い、検索用の予約語は登録しない。
                concept = data.get('concept', '').strip()
                if concept == '未設定' or len(concept) > 40:
                    raise ValueError('未設定以外のコンセプト名を40文字以内で入力してください。')
                if concept:
                    component['concept'] = concept
                source_fields = ['html', 'css', 'js']
                if data.get('react', '').strip():
                    component['react_path'] = f'components/{slug}.jsx'
                    source_fields.append('react')
                # このリクエストで作成したファイルだけを記録し、途中で失敗した場合に取り消す。
                created = []
                try:
                    for field in source_fields:
                        target = ROOT / component[f'{field}_path']
                        with target.open('x', encoding='utf-8', newline='') as source:
                            created.append(target)
                            source.write(data.get(field, ''))
                    catalog['components'].append(component)
                    write_catalog(catalog)
                except Exception:
                    for target in created:
                        target.unlink(missing_ok=True)
                    raise
            self.respond(201, component)
        except (ValueError, json.JSONDecodeError) as error:
            self.respond(400, {'error': str(error)})
        except Exception:
            self.respond(500, {'error': '保存できませんでした。サーバーのログを確認してください。'})

    # 削除は登録先の移動だけを行う。復元できるようにソースファイルは残す。
    def do_DELETE(self):
        route, _, component_id = urlsplit(self.path).path.rpartition('/')
        if route != '/api/components' or not component_id:
            self.respond(404, {'error': '部品が見つかりませんでした。'})
            return
        if not self.request_from_catalog():
            self.respond(403, {'error': 'この画面から削除してください。'})
            return
        component_id = unquote(component_id)
        try:
            with LOCK:
                catalog = json.loads((ROOT / 'catalog.json').read_text(encoding='utf-8'))
                components = catalog['components']
                deleted_components = catalog.setdefault('deleted_components', [])
                component = next((entry for entry in components if entry['id'] == component_id), None)
                if component is not None:
                    components.remove(component)
                    deleted_components.append(component)
                    write_catalog(catalog)
                # 通信断などで同じ削除が再送された場合、削除済みなら成功として扱う。
                found = component is not None or any(entry['id'] == component_id for entry in deleted_components)
        except Exception:
            self.respond(500, {'error': '削除できませんでした。サーバーのログを確認してください。'})
            return
        if found:
            self.respond(200, {'id': component_id})
        else:
            self.respond(404, {'error': '部品が見つかりませんでした。'})

    # 日本語をUTF-8に変換してから長さを計算し、文字数ではなく送信バイト数を返す。
    def respond(self, status, data):
        body = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

# このPCからのみ接続できるようにループバックアドレスで待ち受ける。
if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1', 8765), partial(Handler, directory=str(ROOT)))
    print('UI catalog: http://localhost:8765', flush=True)
    server.serve_forever()
