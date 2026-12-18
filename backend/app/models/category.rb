class Category < ActiveRecord::Base
  has_many :components

  # カタログの文字列IDを外部へ返し、DB内部の連番は公開しない。
  def entry
    { id: slug, label: label }
  end
end
