Rails.application.routes.draw do
  # 既存の本が使うURLを維持し、部品ソースの取得先だけDBに置き換える。
  root "book#show"
  get "index.html", to: "book#show"
  get "search", to: "book#search"
  get ":library.js", to: "catalog#javascript", constraints: { library: /book|turbo|stimulus/ }
  get "catalog.json", to: "catalog#catalog"
  get "components/:slug.:ext", to: "catalog#source", format: false
  post "api/components", to: "catalog#create"
  delete "api/components/:slug", to: "catalog#destroy"
  scope "api/v1" do
    get "/", to: "catalog#guide"
    get "components", to: "catalog#index"
    get "components/:slug", to: "catalog#show"
    get "components/:slug/code", to: "catalog#code"
  end
  get "*file", to: "catalog#asset", format: false
end
