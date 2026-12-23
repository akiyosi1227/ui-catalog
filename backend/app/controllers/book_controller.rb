class BookController < ActionController::Base
  # Python版と同じ紙面を使う。信頼できるリポジトリ内のHTMLだけを土台にし、投稿内容はここに連結しない。
  def show
    source = Rails.root.parent.join("index.html").read
    render html: source.sub("<!-- rails:hotwire -->", '<script type="module" src="/book.js"></script>').html_safe, layout: false
  end

  # 書誌情報だけで候補を検索し、該当部品を直接開ける目次をTurbo Frameへ返す。
  def search
    @query = params[:q].to_s
    # 候補数を8件に制限する前に紙面と同じ条件を適用する。
    @category = params[:category].to_s
    @concept = params[:concept].to_s
    @matches = Component.visible.filtered(@category, @concept).search(@query).order(:id).limit(8).pluck(:slug, :name)
    render layout: false
  end

end
