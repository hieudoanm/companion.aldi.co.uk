import json
import sqlite3

from aldi_data.db import connect, initialise_schema, product_row, write_snapshot
from aldi_data.api import CataloguePage, CatalogueSnapshot
from aldi_data.static_export import build_export


def product(sku="1", name="Semi Skimmed Milk"):
    return {
        "sku": sku,
        "name": name,
        "brandName": "COWBELLE",
        "urlSlugText": "cowbelle-semi-skimmed-milk",
        "quantityMin": 1,
        "quantityMax": 99,
        "quantityInterval": 1,
        "quantityDefault": 1,
        "quantityUnit": "ea",
        "weightType": "0",
        "sellingSize": "2 L",
        "price": {
            "amount": 155,
            "amountRelevant": 155,
            "amountRelevantDisplay": "£1.55",
            "comparison": 78,
            "comparisonDisplay": "£0.78/1 L",
            "currencyCode": "GBP",
            "currencySymbol": "£",
        },
        "categories": [
            {"id": "1", "name": "Chilled Food", "urlSlugText": "chilled-food"},
            {"id": "2", "name": "Milk", "urlSlugText": "chilled-food/milk"},
        ],
        "assets": [
            {
                "url": "https://images.test/{width}/{slug}",
                "maxWidth": 1000,
                "maxHeight": 1000,
                "mimeType": "image/*",
                "assetType": "FR01",
            }
        ],
        "badges": [],
    }


def snapshot(products):
    rows = list(products)
    payload = {"meta": {"pagination": {"totalCount": len(rows)}}, "data": rows}
    return CatalogueSnapshot(
        pages=(CataloguePage(offset=0, limit=60, payload=payload),),
        rows=tuple(rows),
        products=tuple(rows),
        source_total_count=len(rows),
        sort="name_asc",
        downloaded_at="2026-01-01T00:00:00Z",
    )


def test_product_row_normalizes_api_casing_and_category_path():
    row = product_row(product())

    assert row["brand_name"] == "COWBELLE"
    assert row["price_amount_relevant"] == 155
    assert row["department"] == "Chilled Food"
    assert row["category"] == "Milk"
    assert row["category_path"] == "Chilled Food / Milk"
    assert json.loads(row["raw_json"])["brandName"] == "COWBELLE"


def test_snapshot_persists_products_children_raw_pages_and_fts(tmp_path):
    db = tmp_path / "aldi.sqlite"
    connection = connect(db)
    initialise_schema(connection)
    with connection:
        run_id = write_snapshot(connection, snapshot([product()]), started_at="2026-01-01T00:00:00Z", source_url="https://example.test")

    assert run_id == 1
    assert connection.execute("SELECT COUNT(*) FROM products").fetchone()[0] == 1
    assert connection.execute("SELECT COUNT(*) FROM raw_pages").fetchone()[0] == 1
    assert connection.execute("SELECT COUNT(*) FROM product_categories").fetchone()[0] == 2
    assert connection.execute("SELECT COUNT(*) FROM product_assets").fetchone()[0] == 1
    assert connection.execute("SELECT COUNT(*) FROM product_fts WHERE product_fts MATCH 'milk'").fetchone()[0] == 1
    fts_row = connection.execute("SELECT sku, name FROM product_fts WHERE product_fts MATCH 'milk'").fetchone()
    assert tuple(fts_row) == ("1", "Semi Skimmed Milk")
    assert json.loads(connection.execute("SELECT payload_json FROM raw_pages").fetchone()[0])["data"][0]["sku"] == "1"
    connection.close()


def test_write_snapshot_removes_products_missing_from_latest_sync(tmp_path):
    db = tmp_path / "aldi.sqlite"
    connection = connect(db)
    initialise_schema(connection)
    with connection:
        write_snapshot(connection, snapshot([product(), product(sku="2", name="Whole Milk")]), started_at="2026-01-01T00:00:00Z", source_url="https://example.test")
    with connection:
        write_snapshot(connection, snapshot([product()]), started_at="2026-01-02T00:00:00Z", source_url="https://example.test")

    assert [tuple(row) for row in connection.execute("SELECT sku FROM products").fetchall()] == [("1",)]
    assert connection.execute("SELECT COUNT(*) FROM ingestion_runs").fetchone()[0] == 2
    assert connection.execute("SELECT COUNT(*) FROM raw_pages").fetchone()[0] == 2
    connection.close()


def test_schema_migration_replaces_contentless_fts(tmp_path):
    db = tmp_path / "aldi.sqlite"
    connection = connect(db)
    connection.execute(
        "CREATE VIRTUAL TABLE product_fts USING fts5(sku UNINDEXED, name, brand_name, category_path, content='')"
    )

    initialise_schema(connection)

    sql = connection.execute("SELECT sql FROM sqlite_master WHERE name = 'product_fts'").fetchone()[0]
    assert "content=''" not in sql.lower()
    assert connection.execute("SELECT value FROM metadata WHERE key = 'schema_version'").fetchone()[0] == "2"
    connection.close()


def test_static_export_contains_compact_product_rows_and_stats(tmp_path):
    db = tmp_path / "aldi.sqlite"
    connection = connect(db)
    initialise_schema(connection)
    second = product(sku="2", name="Whole Milk")
    with connection:
        write_snapshot(connection, snapshot([product(), second]), started_at="2026-01-01T00:00:00Z", source_url="https://example.test")

    payload = build_export(connection)
    connection.close()

    assert payload["stats"]["products"] == 2
    assert payload["stats"]["departments"] == 1
    assert payload["stats"]["brands"] == 1
    assert payload["departments"] == [{"name": "Chilled Food", "count": 2}]
    assert payload["brands"] == [{"name": "COWBELLE", "count": 2}]
    assert payload["schema"] == 2
    assert payload["fields"][-2:] == ["sellingSize", "comparisonPence"]
    assert payload["stats"]["price"]["minPence"] == 155
    assert payload["products"][0][0] == "1"
    assert payload["products"][0][5] == "Chilled Food / Milk"
    assert payload["products"][0][10] == "https://images.test/500/cowbelle-semi-skimmed-milk"
    assert payload["products"][0][11].endswith("cowbelle-semi-skimmed-milk-1")
    assert payload["products"][0][14] == "2 L"
    assert payload["products"][0][15] == 78
