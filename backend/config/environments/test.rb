Rails.application.configure do
  config.action_dispatch.show_exceptions = :rescuable
  config.active_support.deprecation = :stderr
end
