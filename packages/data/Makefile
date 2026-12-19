.DEFAULT_GOAL := help

.PHONY: help sync test query summary export-static clean

help:
	@echo "aldi-data — Aldi UK catalogue -> SQLite"
	@echo ""
	@echo "  make sync           download all products -> aldi-products.sqlite + landing JSON"
	@echo "  make test           run pytest"
	@echo "  make summary        print database summary"
	@echo "  make query Q=milk   query products by name/brand/category/SKU"
	@echo "  make clean          remove caches and derived SQLite data"

sync:
	uv run aldi-data sync --export-static ../landing/src/data/catalogue.json

test:
	uv run pytest -q

summary:
	uv run aldi-data summary

query:
	uv run aldi-data query "$(Q)"

export-static:
	uv run aldi-data export-static ../landing/src/data/catalogue.json

clean:
	find . -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null || true
	rm -rf .pytest_cache
	rm -f aldi-products.sqlite aldi-products.sqlite-shm aldi-products.sqlite-wal
