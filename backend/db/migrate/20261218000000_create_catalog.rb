class CreateCatalog < ActiveRecord::Migration[8.1]
  def change
    # 章順と部品の表示順は登録ID順で再現する。公開用IDは元の文字列を引き継ぐ。
    create_table :categories do |t|
      t.string :slug, null: false, index: { unique: true }
      t.string :label, null: false
    end
    create_table :components do |t|
      t.string :slug, null: false, index: { unique: true }
      t.references :category, foreign_key: true
      t.string :name, null: false
      t.text :purpose, null: false
      t.text :html, null: false
      t.text :css, null: false, default: ""
      t.text :js
      t.text :react
      # 既存の部品ごとに異なる使い方、状態、依存関係、出典などは元の構造で保持する。
      t.jsonb :metadata, null: false, default: {}
      t.datetime :deleted_at
      t.timestamps
    end
  end
end
