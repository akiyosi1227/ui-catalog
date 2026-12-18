ENV["RAILS_ENV"] = "test"
require_relative "../config/environment"
require "rails/test_help"

class CatalogTest < ActionDispatch::IntegrationTest
  setup do
    host! "localhost"
    @headers = { "Origin" => "http://localhost" }
    @payload = {name: "試験用ボタン", purpose: "保存する", html: "<button>保存</button>",
                css: "button{color:green}", js: "void 0", react: "export default () => null"}
  end

  # テスト用DBのトランザクション内だけで登録し、表示用とAI用の経路を両方検証する。
  test "one record feeds the book, search and API until soft deletion" do
    post "/api/components", params: @payload, headers: @headers, as: :json
    assert_response :created
    id = response.parsed_body.fetch("id")
    get "/catalog.json"
    assert response.parsed_body["components"].any? { |row| row["id"] == id }
    get "/api/v1/components", params: {q: "試験用 保存", react: "true"}
    assert_equal [id], response.parsed_body["components"].pluck("id")
    get "/search", params: {q: "試験用"}
    assert_select "turbo-frame#book-matches button", "試験用ボタン"
    get "/api/v1/components/#{id}/code"
    assert_equal @payload[:react], response.parsed_body["react"]
    get "/components/#{id}.html"
    assert_equal "text/plain", response.media_type
    assert_equal @payload[:html], response.body
    2.times do
      delete "/api/components/#{id}", headers: @headers
      assert_response :ok
    end
    get "/api/v1/components/#{id}"
    assert_response :not_found
    get "/components/#{id}.html"
    assert_response :not_found
    assert Component.find_by!(slug: id).deleted_at
  end

  test "reject unrelated origins, missing fields and private files" do
    post "/api/components", params: @payload, as: :json, headers: {"Origin"=>"https://example.org"}
    assert_response :forbidden
    post "/api/components", params: {name:"空"}, headers: @headers, as: :json
    assert_response :unprocessable_content
    get "/backend/config/database.yml"
    assert_response :not_found
  end
  # 画面から情報を推測せず、案内→候補→詳細→必要な言語の順に取得できることを保証する。
  test "AI follows typed links without loading unrelated code" do
    post "/api/components", params: @payload.merge(behavior: "送信の見本"), headers: @headers, as: :json
    get "/api/v1"
    assert_response :ok
    get response.parsed_body.dig("search", "url"), params: {q: "React 送信の見本", limit: 1}
    candidate = response.parsed_body.fetch("components").first
    assert_nil response.parsed_body["next_offset"]
    assert_includes candidate["languages"], "react"
    assert_not candidate.key?("html")
    get candidate["detail_url"]
    assert_equal candidate["id"], response.parsed_body["id"]
    get candidate["code_url"], params: {languages: "react,css"}
    assert_equal @payload.stringify_keys.slice("react","css"), response.parsed_body
    get candidate["code_url"], params: {languages: "metadata"}
    assert_response :bad_request
  end
end
