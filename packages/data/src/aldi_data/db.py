"""SQLite persistence for the Aldi UK catalogue."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from .api import AldiClient, CatalogueSnapshot, download_catalogue, utc_now_iso

PACKAGE_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DB_PATH = PACKAGE_ROOT / "aldi-products.sqlite"
SCHEMA_VERSION = 2


def dumps(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True)


SCHEMA = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS metadata (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ingestion_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  status TEXT NOT NULL,
  source_url TEXT NOT NULL,
  sort TEXT NOT NULL,
  page_size INTEGER NOT NULL,
  source_total_count INTEGER NOT NULL DEFAULT 0,
  row_count INTEGER NOT NULL DEFAULT 0,
  product_count INTEGER NOT NULL DEFAULT 0,
  error TEXT
);

CREATE TABLE IF NOT EXISTS raw_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id INTEGER NOT NULL REFERENCES ingestion_runs(id) ON DELETE CASCADE,
  page_offset INTEGER NOT NULL,
  page_limit INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  fetched_at TEXT NOT NULL,
  UNIQUE(run_id, page_offset)
);

CREATE TABLE IF NOT EXISTS products (
  sku TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand_name TEXT,
  url_slug_text TEXT,
  age_restriction INTEGER,
  alcohol REAL,
  discontinued INTEGER NOT NULL DEFAULT 0,
  discontinued_note TEXT,
  not_for_sale INTEGER NOT NULL DEFAULT 0,
  not_for_sale_reason TEXT,
  quantity_min REAL,
  quantity_max REAL,
  quantity_interval REAL,
  quantity_default REAL,
  quantity_unit TEXT,
  weight_type TEXT,
  selling_size TEXT,
  energy_class TEXT,
  on_sale_date TEXT,
  on_sale_date_display TEXT,
  is_abstract INTEGER NOT NULL DEFAULT 0,
  abstract_sku TEXT,
  is_dropship INTEGER NOT NULL DEFAULT 0,
  selling_unit_display TEXT,
  content_unit TEXT,
  department TEXT NOT NULL DEFAULT 'Uncategorised',
  category TEXT NOT NULL DEFAULT 'Uncategorised',
  category_path TEXT NOT NULL DEFAULT 'Uncategorised',
  price_amount INTEGER,
  price_amount_relevant INTEGER,
  price_amount_relevant_display TEXT,
  bottle_deposit INTEGER,
  bottle_deposit_display TEXT,
  comparison INTEGER,
  comparison_display TEXT,
  currency_code TEXT,
  currency_symbol TEXT,
  per_unit TEXT,
  per_unit_display TEXT,
  was_price_display TEXT,
  additional_price_info TEXT,
  savings_display TEXT,
  bottle_deposit_type TEXT,
  fee_text TEXT,
  country_extensions_json TEXT,
  price_json TEXT,
  raw_json TEXT NOT NULL,
  first_seen_run_id INTEGER NOT NULL REFERENCES ingestion_runs(id),
  last_seen_run_id INTEGER NOT NULL REFERENCES ingestion_runs(id),
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_name);
CREATE INDEX IF NOT EXISTS idx_products_department ON products(department);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price_amount_relevant);
CREATE INDEX IF NOT EXISTS idx_products_on_sale_date ON products(on_sale_date);

CREATE TABLE IF NOT EXISTS product_categories (
  sku TEXT NOT NULL REFERENCES products(sku) ON DELETE CASCADE,
  category_id TEXT,
  category_name TEXT NOT NULL,
  category_slug TEXT,
  position INTEGER NOT NULL,
  PRIMARY KEY (sku, category_name, position)
);

CREATE INDEX IF NOT EXISTS idx_product_categories_name ON product_categories(category_name);

CREATE TABLE IF NOT EXISTS product_assets (
  sku TEXT NOT NULL REFERENCES products(sku) ON DELETE CASCADE,
  url TEXT NOT NULL,
  max_width INTEGER,
  max_height INTEGER,
  mime_type TEXT,
  asset_type TEXT,
  alt TEXT,
  display_name TEXT,
  position INTEGER NOT NULL,
  PRIMARY KEY (sku, position, url)
);

CREATE INDEX IF NOT EXISTS idx_product_assets_type ON product_assets(asset_type);

CREATE TABLE IF NOT EXISTS product_badges (
  sku TEXT NOT NULL REFERENCES products(sku) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  badge_json TEXT NOT NULL,
  PRIMARY KEY (sku, position, badge_json)
);

CREATE VIRTUAL TABLE IF NOT EXISTS product_fts USING fts5(
  sku UNINDEXED,
  name,
  brand_name,
  category_path
);
"""


PRODUCT_COLUMNS = [
    "sku",
    "name",
    "brand_name",
    "url_slug_text",
    "age_restriction",
    "alcohol",
    "discontinued",
    "discontinued_note",
    "not_for_sale",
    "not_for_sale_reason",
    "quantity_min",
    "quantity_max",
    "quantity_interval",
    "quantity_default",
    "quantity_unit",
    "weight_type",
    "selling_size",
    "energy_class",
    "on_sale_date",
    "on_sale_date_display",
    "is_abstract",
    "abstract_sku",
    "is_dropship",
    "selling_unit_display",
    "content_unit",
    "department",
    "category",
    "category_path",
    "price_amount",
    "price_amount_relevant",
    "price_amount_relevant_display",
    "bottle_deposit",
    "bottle_deposit_display",
    "comparison",
    "comparison_display",
    "currency_code",
    "currency_symbol",
    "per_unit",
    "per_unit_display",
    "was_price_display",
    "additional_price_info",
    "savings_display",
    "bottle_deposit_type",
    "fee_text",
    "country_extensions_json",
    "price_json",
    "raw_json",
]


def connect(db_path: Path | str = DEFAULT_DB_PATH) -> sqlite3.Connection:
    path = Path(db_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(path)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA journal_mode = WAL")
    return connection


def initialise_schema(connection: sqlite3.Connection) -> None:
    existing_fts = connection.execute(
        "SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'product_fts'"
    ).fetchone()
    if existing_fts and "content=''" in str(existing_fts[0]).lower():
        connection.execute("DROP TABLE product_fts")
    connection.executescript(SCHEMA)
    connection.execute(
        "INSERT OR REPLACE INTO metadata(key, value) VALUES ('schema_version', ?)",
        (str(SCHEMA_VERSION),),
    )


def categories(product: dict[str, Any]) -> list[dict[str, Any]]:
    return [item for item in product.get("categories", []) if isinstance(item, dict) and item.get("name")]


def category_fields(product: dict[str, Any]) -> tuple[str, str, str]:
    names = [str(item["name"]) for item in categories(product)]
    if not names:
        return "Uncategorised", "Uncategorised", "Uncategorised"
    return names[0], names[-1], " / ".join(names)


def product_row(product: dict[str, Any]) -> dict[str, Any]:
    price = product.get("price") if isinstance(product.get("price"), dict) else {}
    department, category, category_path = category_fields(product)
    values = {
        "sku": str(product.get("sku") or ""),
        "name": str(product.get("name") or "Unnamed product"),
        "brand_name": product.get("brandName"),
        "url_slug_text": product.get("urlSlugText"),
        "age_restriction": product.get("ageRestriction"),
        "alcohol": product.get("alcohol"),
        "discontinued": int(bool(product.get("discontinued"))),
        "discontinued_note": product.get("discontinuedNote"),
        "not_for_sale": int(bool(product.get("notForSale"))),
        "not_for_sale_reason": product.get("notForSaleReason"),
        "quantity_min": product.get("quantityMin"),
        "quantity_max": product.get("quantityMax"),
        "quantity_interval": product.get("quantityInterval"),
        "quantity_default": product.get("quantityDefault"),
        "quantity_unit": product.get("quantityUnit"),
        "weight_type": product.get("weightType"),
        "selling_size": product.get("sellingSize"),
        "energy_class": product.get("energyClass"),
        "on_sale_date": product.get("onSaleDate"),
        "on_sale_date_display": product.get("onSaleDateDisplay"),
        "is_abstract": int(bool(product.get("isAbstract"))),
        "abstract_sku": product.get("abstractSku"),
        "is_dropship": int(bool(product.get("isDropship"))),
        "selling_unit_display": product.get("sellingUnitDisplay"),
        "content_unit": product.get("contentUnit"),
        "department": department,
        "category": category,
        "category_path": category_path,
        "price_amount": price.get("amount"),
        "price_amount_relevant": price.get("amountRelevant"),
        "price_amount_relevant_display": price.get("amountRelevantDisplay"),
        "bottle_deposit": price.get("bottleDeposit"),
        "bottle_deposit_display": price.get("bottleDepositDisplay"),
        "comparison": price.get("comparison"),
        "comparison_display": price.get("comparisonDisplay"),
        "currency_code": price.get("currencyCode"),
        "currency_symbol": price.get("currencySymbol"),
        "per_unit": price.get("perUnit"),
        "per_unit_display": price.get("perUnitDisplay"),
        "was_price_display": price.get("wasPriceDisplay"),
        "additional_price_info": price.get("additionalInfo"),
        "savings_display": price.get("savingsDisplay"),
        "bottle_deposit_type": price.get("bottleDepositType"),
        "fee_text": price.get("feeText"),
        "country_extensions_json": dumps(product.get("countryExtensions")),
        "price_json": dumps(price),
        "raw_json": dumps(product),
    }
    return {column: values[column] for column in PRODUCT_COLUMNS}


def insert_product(connection: sqlite3.Connection, product: dict[str, Any], run_id: int, now: str) -> None:
    row = product_row(product)
    columns = [*PRODUCT_COLUMNS, "first_seen_run_id", "last_seen_run_id", "updated_at"]
    placeholders = ", ".join(f":{column}" for column in columns)
    updates = ", ".join(f"{column} = excluded.{column}" for column in PRODUCT_COLUMNS if column != "sku")
    connection.execute(
        f"""
        INSERT INTO products ({', '.join(columns)})
        VALUES ({placeholders})
        ON CONFLICT(sku) DO UPDATE SET
          {updates},
          last_seen_run_id = excluded.last_seen_run_id,
          updated_at = excluded.updated_at
        """,
        {**row, "first_seen_run_id": run_id, "last_seen_run_id": run_id, "updated_at": now},
    )

    sku = row["sku"]
    connection.execute("DELETE FROM product_categories WHERE sku = ?", (sku,))
    connection.execute("DELETE FROM product_assets WHERE sku = ?", (sku,))
    connection.execute("DELETE FROM product_badges WHERE sku = ?", (sku,))

    for position, item in enumerate(categories(product)):
        connection.execute(
            """
            INSERT OR IGNORE INTO product_categories(sku, category_id, category_name, category_slug, position)
            VALUES (?, ?, ?, ?, ?)
            """,
            (sku, item.get("id"), item.get("name"), item.get("urlSlugText"), position),
        )

    for position, item in enumerate(item for item in product.get("assets", []) if isinstance(item, dict) and item.get("url")):
        connection.execute(
            """
            INSERT OR IGNORE INTO product_assets(
              sku, url, max_width, max_height, mime_type, asset_type, alt, display_name, position
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                sku,
                item.get("url"),
                item.get("maxWidth"),
                item.get("maxHeight"),
                item.get("mimeType"),
                item.get("assetType"),
                item.get("alt"),
                item.get("displayName"),
                position,
            ),
        )

    for position, badge in enumerate(product.get("badges", []) if isinstance(product.get("badges"), list) else []):
        connection.execute(
            "INSERT OR IGNORE INTO product_badges(sku, position, badge_json) VALUES (?, ?, ?)",
            (sku, position, dumps(badge)),
        )


def rebuild_fts(connection: sqlite3.Connection) -> None:
    connection.execute("DELETE FROM product_fts")
    connection.execute(
        """
        INSERT INTO product_fts(sku, name, brand_name, category_path)
        SELECT sku, name, COALESCE(brand_name, ''), category_path FROM products
        """
    )


def write_snapshot(connection: sqlite3.Connection, snapshot: CatalogueSnapshot, *, started_at: str, source_url: str) -> int:
    now = utc_now_iso()
    cursor = connection.execute(
        """
        INSERT INTO ingestion_runs(
          started_at, completed_at, status, source_url, sort, page_size,
          source_total_count, row_count, product_count, error
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
        """,
        (
            started_at,
            now,
            "completed",
            source_url,
            snapshot.sort,
            snapshot.pages[0].limit if snapshot.pages else 0,
            snapshot.source_total_count,
            snapshot.row_count,
            snapshot.product_count,
        ),
    )
    run_id = int(cursor.lastrowid)

    for page in snapshot.pages:
        connection.execute(
            """
            INSERT INTO raw_pages(run_id, page_offset, page_limit, payload_json, fetched_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (run_id, page.offset, page.limit, dumps(page.payload), snapshot.downloaded_at),
        )

    for product in snapshot.products:
        insert_product(connection, product, run_id, now)

    connection.execute("DELETE FROM products WHERE last_seen_run_id != ?", (run_id,))
    rebuild_fts(connection)
    connection.execute(
        "INSERT OR REPLACE INTO metadata(key, value) VALUES ('last_successful_run_id', ?)",
        (str(run_id),),
    )
    connection.execute(
        "INSERT OR REPLACE INTO metadata(key, value) VALUES ('last_synced_at', ?)",
        (snapshot.downloaded_at,),
    )
    return run_id


def sync_database(
    db_path: Path | str = DEFAULT_DB_PATH,
    *,
    client: AldiClient | None = None,
    page_size: int = 60,
    sort: str = "name_asc",
    concurrency: int = 4,
) -> tuple[int, CatalogueSnapshot]:
    """Download the complete catalogue and persist it atomically to SQLite."""

    client = client or AldiClient()
    started_at = utc_now_iso()
    snapshot = download_catalogue(client, page_size=page_size, sort=sort, concurrency=concurrency)
    connection = connect(db_path)
    try:
        initialise_schema(connection)
        with connection:
            run_id = write_snapshot(connection, snapshot, started_at=started_at, source_url=client.base_url)
    finally:
        connection.close()
    return run_id, snapshot
