"""Command-line interface for the Aldi catalogue data package."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from .api import AldiApiError
from .db import DEFAULT_DB_PATH, connect, sync_database
from .static_export import export_static_catalogue


def print_summary(db_path: Path) -> int:
    connection = connect(db_path)
    try:
        product_count = connection.execute("SELECT COUNT(*) FROM products").fetchone()[0]
        run = connection.execute(
            """
            SELECT id, completed_at, source_total_count, row_count, product_count
            FROM ingestion_runs
            ORDER BY id DESC
            LIMIT 1
            """
        ).fetchone()
        price = connection.execute(
            """
            SELECT MIN(price_amount_relevant), MAX(price_amount_relevant), AVG(price_amount_relevant)
            FROM products WHERE price_amount_relevant IS NOT NULL
            """
        ).fetchone()
        departments = connection.execute(
            """
            SELECT department, COUNT(*) AS count FROM products
            GROUP BY department ORDER BY count DESC, department LIMIT 10
            """
        ).fetchall()
    finally:
        connection.close()

    print(f"database: {db_path}")
    print(f"products: {product_count}")
    if run:
        print(
            f"last run: #{run[0]} at {run[1]} "
            f"({run[2]} source rows, {run[3]} downloaded rows, {run[4]} unique products)"
        )
    if price and price[0] is not None:
        print(f"price range: £{price[0] / 100:.2f}–£{price[1] / 100:.2f}; average £{price[2] / 100:.2f}")
    print("top departments:")
    for department, count in departments:
        print(f"  {department}: {count}")
    return 0


def query_products(term: str, db_path: Path, limit: int, as_json: bool) -> int:
    connection = connect(db_path)
    try:
        like = f"%{term.lower()}%"
        rows = connection.execute(
            """
            SELECT sku, name, brand_name, category_path, price_amount_relevant_display,
                   comparison_display, url_slug_text
            FROM products
            WHERE lower(name || ' ' || COALESCE(brand_name, '') || ' ' || category_path || ' ' || sku) LIKE ?
            ORDER BY name COLLATE NOCASE
            LIMIT ?
            """,
            (like, limit),
        ).fetchall()
    finally:
        connection.close()

    products = [
        {
            "sku": row[0],
            "name": row[1],
            "brand": row[2],
            "categoryPath": row[3],
            "price": row[4],
            "comparison": row[5],
            "url": f"https://www.aldi.co.uk/product/{row[6] + '-' if row[6] else ''}{row[0]}",
        }
        for row in rows
    ]
    if as_json:
        print(json.dumps(products, indent=2, ensure_ascii=False))
    else:
        for product in products:
            print(f"{product['price'] or '—':>8}  {product['name']}  [{product['brand'] or 'Unbranded'}]")
            print(f"          {product['categoryPath']} · {product['url']}")
        print(f"{len(products)} result(s)")
    return 0


def parser() -> argparse.ArgumentParser:
    root = argparse.ArgumentParser(description="Aldi UK catalogue downloader and SQLite query tool")
    root.add_argument("--db", type=Path, default=DEFAULT_DB_PATH, help=f"SQLite database path (default: {DEFAULT_DB_PATH})")
    commands = root.add_subparsers(dest="command", required=True)

    sync = commands.add_parser("sync", help="download the complete catalogue and write SQLite")
    sync.add_argument("--page-size", type=int, default=60, choices=[12, 16, 24, 30, 32, 48, 60])
    sync.add_argument("--concurrency", type=int, default=4, help="maximum concurrent page requests")
    sync.add_argument("--sort", default="name_asc", help="upstream deterministic pagination sort")
    sync.add_argument("--export-static", type=Path, help="also write the compact landing JSON payload")

    commands.add_parser("summary", help="print database summary")

    query = commands.add_parser("query", help="query products in SQLite")
    query.add_argument("term", help="name, brand, category, or SKU search term")
    query.add_argument("--limit", type=int, default=20)
    query.add_argument("--json", action="store_true")

    export = commands.add_parser("export-static", help="write compact JSON for packages/landing")
    export.add_argument("output", type=Path)
    return root


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    try:
        if args.command == "sync":
            run_id, snapshot = sync_database(
                args.db,
                page_size=args.page_size,
                sort=args.sort,
                concurrency=args.concurrency,
            )
            print(
                f"synced {snapshot.product_count} unique products from {snapshot.row_count} rows "
                f"({snapshot.source_total_count} upstream rows) into {args.db} as run #{run_id}"
            )
            if args.export_static:
                payload = export_static_catalogue(args.export_static, args.db)
                print(f"exported {payload['stats']['products']} products to {args.export_static}")
            return 0
        if args.command == "summary":
            return print_summary(args.db)
        if args.command == "query":
            return query_products(args.term, args.db, args.limit, args.json)
        if args.command == "export-static":
            payload = export_static_catalogue(args.output, args.db)
            print(f"exported {payload['stats']['products']} products to {args.output}")
            return 0
    except (AldiApiError, OSError, ValueError) as error:
        print(f"aldi-data: {error}", file=sys.stderr)
        return 1
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
