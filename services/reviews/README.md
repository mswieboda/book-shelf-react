# Reviews service

Internal service that will own book ratings and notes for [Shelf](../../README.md). Rails 8 (API mode) with Grape, on Postgres.

**Status:** scaffolded. The `Review` model and `/v1/reviews` endpoints are planned in [milestone B4](../../PLAN.md#milestone-b4-reviews-service-rails-api--grape). Only the Node gateway will call this service, never the browser.

## Development

Needs Ruby 3.4 and the Postgres container from the repo root (`docker compose up -d`).

```sh
bundle install
bin/rails db:prepare
bin/dev                        # http://localhost:4001
curl -i localhost:4001/up      # health check
bundle exec rspec
```

Database settings come from `DB_HOST`, `DB_PORT`, `DB_USER` and `DB_PASSWORD`, and default to the local container. More detail is in the [backend setup guide](../../docs/BACKEND_SETUP.md#4-rails--grape-reviews-service-b4).
