require_relative "boot"
require "rails"
require "active_record/railtie"
require "action_controller/railtie"
require "rails/test_unit/railtie"
Bundler.require(*Rails.groups)

module CatalogBackend
  class Application < Rails::Application
    config.load_defaults 8.1
    config.api_only = true
    config.eager_load = false
    # ローカル試作では公開ホストを許さず、静的ファイルも明示したものだけ返す。
    config.hosts = ["localhost", "127.0.0.1"]
    config.public_file_server.enabled = false
    config.action_controller.wrap_parameters_by_default = false
    config.filter_parameters += %i[html css js react]
  end
end
