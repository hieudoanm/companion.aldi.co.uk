"""Compact static-catalogue export consumed by the Next.js landing package."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any
from urllib.parse import quote

from .db import DEFAULT_DB_PATH, connect

PRODUCT_URL = "https://www.aldi.co.uk/product"
IMAGE_WIDTH = 500

FIELDS = [
    "sku",
    "name",
    "brand",
    "department",
    "category",
    "categoryPath",
    "pricePence",
    "priceDisplay",
    "comparisonDisplay",
    "currencyCode",
    "imageUrl",
    "productUrl",
    "onSaleDate",
    "discontinued",
    "sellingSize",
    "comparisonPence",
]


def image_url(template: str | None, slug: str | None, sku: str) -> str | None:
    if not template:
        return None
    return template.replace("{width}", str(IMAGE_WIDTH)).replace("{slug}", quote(slug or sku))


def product_url(slug: str | None, sku: str) -> str:
    return f"{PRODUCT_URL}/{slug + '-' if slug else ''}{sku}"


def rows(connection: sqlite3.Connection) -> list[sqlite3.Row]:
    return connection.execute(
        """
        SELECT
          p.sku,
          p.name,
          COALESCE(p.brand_name, 'Unbranded') AS brand,
          p.department,
          p.category,
          p.category_path,
          p.price_amount_relevant,
          p.price_amount_relevant_display,
          p.comparison_display,
          p.selling_size,
          p.comparison,
          COALESCE(p.currency_code, 'GBP') AS currency_code,
          p.url_slug_text,
          p.on_sale_date,
          p.discontinued,
          COALESCE(
            (SELECT url FROM product_assets AS a
             WHERE a.sku = p.sku AND a.asset_type = 'FR01'
             ORDER BY a.position LIMIT 1),
            (SELECT url FROM product_assets AS a
             WHERE a.sku = p.sku
             ORDER BY a.position LIMIT 1)
          ) AS image_template
        FROM products AS p
        ORDER BY p.name COLLATE NOCASE, p.sku
        """
    ).fetchall()


def counts(connection: sqlite3.Connection, column: str) -> list[dict[str, Any]]:
    if column not in {"department", "brand_name", "category"}:
        raise ValueError("unsupported count column")
    return [
        {"name": row["name"], "count": row["count"]}
        for row in connection.execute(
            f"""
            SELECT COALESCE({column}, 'Unknown') AS name, COUNT(*) AS count
            FROM products
            GROUP BY COALESCE({column}, 'Unknown')
            ORDER BY count DESC, name COLLATE NOCASE
            """
        )
    ]


def build_export(connection: sqlite3.Connection) -> dict[str, Any]:
    products: list[list[Any]] = []
    for row in rows(connection):
        slug = row["url_slug_text"]
        sku = row["sku"]
        products.append(
            [
                sku,
                row["name"],
                row["brand"],
                row["department"],
                row["category"],
                row["category_path"],
                row["price_amount_relevant"],
                row["price_amount_relevant_display"],
                row["comparison_display"],
                row["currency_code"],
                image_url(row["image_template"], slug, sku),
                product_url(slug, sku),
                row["on_sale_date"],
                bool(row["discontinued"]),
                row["selling_size"],
                row["comparison"],
            ]
        )

    price = connection.execute(
        """
        SELECT MIN(price_amount_relevant) AS minimum,
               MAX(price_amount_relevant) AS maximum,
               AVG(price_amount_relevant) AS average
        FROM products
        WHERE price_amount_relevant IS NOT NULL
        """
    ).fetchone()
    metadata = connection.execute("SELECT value FROM metadata WHERE key = 'last_synced_at'").fetchone()

    return {
        "schema": 2,
        "generatedAt": metadata["value"] if metadata else None,
        "fields": FIELDS,
        "stats": {
            "products": len(products),
            "departments": len(counts(connection, "department")),
            "brands": len(counts(connection, "brand_name")),
            "price": {
                "minPence": price["minimum"],
                "maxPence": price["maximum"],
                "averagePence": round(price["average"] or 0, 2),
            },
        },
        "departments": counts(connection, "department"),
        "brands": counts(connection, "brand_name"),
        "categories": counts(connection, "category"),
        "products": products,
    }


def export_static_catalogue(
    output: Path | str,
    db_path: Path | str = DEFAULT_DB_PATH,
) -> dict[str, Any]:
    """Write the compact JSON payload used by the statically exported landing app."""

    connection = connect(db_path)
    try:
        payload = build_export(connection)
    finally:
        connection.close()

    destination = Path(output)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    return payload
