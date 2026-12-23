# 初回だけ元のJSONと各言語のファイルを読む。途中で失敗した場合は章も含めて取り消す。
root = Rails.root.parent
data = JSON.parse(root.join("catalog.json").read)
Component.transaction do
  data.fetch("categories").each do |item|
    Category.find_or_create_by!(slug: item.fetch("id")) { |c| c.label = item.fetch("label") }
  end
  data.fetch("components").each do |item|
    slug = item.fetch("id")
    # 再実行しても編集内容を上書きせず、削除済み部品も復活させない。
    if (existing = Component.find_by(slug: slug))
      # 既存DBへの移行では欠けているコンセプトだけ補う。コードや設定済みの値、削除済みの行は変更しない。
      if item["concept"].present? && !existing.deleted_at && !existing.metadata.key?("concept")
        existing.update!(metadata: existing.metadata.merge("concept" => item["concept"]))
      end
      next
    end
    category = item["category"] == "uncategorized" ? nil : Category.find_by!(slug: item.fetch("category"))
    sources = {}
    Component::SOURCES.each do |ext, column|
      path = item["#{column}_path"]
      next unless path
      raise "不正なパス #{path}" unless slug.match?(/\A[\w-]+\z/) && path == "components/#{slug}.#{ext}"
      sources[column] = root.join(path).read
    end
    Component.create!(slug: slug, category: category, name: item.fetch("name"),
      purpose: item.fetch("purpose"), metadata: item.except("id","name","category","purpose"), **sources)
  end
end
puts "登録済み #{Component.visible.count} 件"
