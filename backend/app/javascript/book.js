import { Turbo } from "/turbo.js";
import { Application, Controller } from "/stimulus.js";

// 本と詳細の戻る操作は従来の履歴管理に任せ、検索候補だけをTurboで差し替える。
Turbo.session.drive = false;
const app = Application.start();
app.register("book", class extends Controller {
  connect() {
    this.input = this.element.querySelector("#component-search");
    this.category = this.element.querySelector("#category-filter");
    this.concept = this.element.querySelector("#concept-filter");
    this.results = this.element.querySelector("#book-matches");
    // 接続後のみStimulusに切り替える。Python版やモジュール読み込み失敗時も従来の矢印は使える。
    this.element.dataset.connected = "true";
  }

  disconnect() {
    clearTimeout(this.timer);
    delete this.element.dataset.connected;
  }

  turn(event) {
    this.element.dispatchEvent(new CustomEvent("book:turn", { detail: event.params.step }));
  }

  search(event) {
    if (event.isComposing) return;
    clearTimeout(this.timer);
    this.results.hidden = true;
    const q = this.input.value.trim();
    if (!q) return;
    // 連続入力中の通信をまとめる。同じ語を入力し直した場合も再取得する。
    this.timer = setTimeout(() => {
      // 日本語や記号を含む名前も1つの検索条件として送信する。
      const params = new URLSearchParams({q, category: this.category.value, concept: this.concept.value});
      const url = new URL("/search?" + params, location.origin).href;
      if (this.results.getAttribute("src") === url) this.results.reload();
      else this.results.src = url;
    }, 180);
  }

  ready() {
    // 遅れて届いた検索結果が新しい入力やしおりの絞り込みを上書きしないようにする。
    const nav = this.results.querySelector("nav");
    if (!nav || nav.dataset.query !== this.input.value.trim() ||
        nav.dataset.category !== this.category.value || nav.dataset.concept !== this.concept.value) return;
    this.results.hidden = !nav.childElementCount || this.element.querySelector("#saved-link").getAttribute("aria-pressed") === "true";
  }

  jump(event) {
    this.results.hidden = true;
    this.element.dispatchEvent(new CustomEvent("book:jump", {detail: event.params.id}));
  }
});
