class Component < ActiveRecord::Base
  belongs_to :category, optional: true
  validates :slug, format: { with: /\A[a-zA-Z0-9_-]+\z/ }
  validates :name, :html, presence: true
  validates :name, length: { maximum: 200 }
  scope :visible, -> { where(deleted_at: nil) }
  # 一覧ではコード本文を読み込まない。プレビューを開いたときだけ別途取得する。
  scope :summaries, -> { select(:id, :slug, :name, :purpose, :category_id, :metadata).includes(:category) }
  SOURCES = { "html" => "html", "css" => "css", "js" => "js", "jsx" => "react" }.freeze

  # 紙面の候補とAI検索で同じ絞り込みを使う。未設定は属性がない旧データも含める。
  def self.filtered(category, concept)
    rows = all
    if category.present?
      rows = category == "uncategorized" ? rows.where(category_id: nil) :
        rows.joins(:category).where(categories: { slug: category.to_s })
    end
    return rows if concept.blank?
    rows.where("COALESCE(NULLIF(metadata->>'concept', ''), '未設定') = ?", concept.to_s)
  end

  # 部品名・用途・カテゴリ・コンセプト・IDを対象に、空白区切りの全語を含む行を検索する。
  def self.search(text)
    text.unicode_normalize(:nfkc).split.reduce(left_joins(:category)) do |rows, term|
      word = "%#{sanitize_sql_like(term)}%"
      rows.where("concat_ws(' ', components.name, components.purpose, categories.label, metadata->>'concept', components.slug) ILIKE ?", word)
    end
  end

  # AIには候補を比較する材料と次の取得先を返す。使い方やソース本文は選択後に読む。
  def candidate
    info = entry
    base = "/api/v1/components/#{slug}"
    info.slice("id", "name", "category", "concept", "purpose", "behavior", "react_path").merge(
      "languages" => SOURCES.values.select { |key| info["#{key}_path"].present? },
      "dependencies" => info["dependencies"],
      "detail_url" => base, "code_url" => "#{base}/code"
    )
  end

  def entry
    metadata.merge("id" => slug, "name" => name, "purpose" => purpose,
                   "category" => category&.slug || "uncategorized")
  end

  # パスは利用者から受け取らず、登録した言語と固有IDから組み立てる。
  def assign_paths
    self.metadata = metadata.merge("preview_path" => "index.html?component=#{slug}")
    SOURCES.each do |ext, column|
      metadata["#{column}_path"] = "components/#{slug}.#{ext}" unless self[column].nil?
    end
  end
end
