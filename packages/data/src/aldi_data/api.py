"""Client for Aldi UK's public product-search API."""

from __future__ import annotations

import threading
import time
from collections import OrderedDict
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlencode

import requests

API_URL = "https://asl.api.aldi.co.uk/commerce/v3/product-search"
DEFAULT_PAGE_SIZE = 60
DEFAULT_SORT = "name_asc"
VALID_PAGE_SIZES = {12, 16, 24, 30, 32, 48, 60}


class AldiApiError(RuntimeError):
    """Raised when the Aldi product API cannot return a valid catalogue page."""


@dataclass(frozen=True)
class CataloguePage:
    """One raw page returned by the upstream product-search endpoint."""

    offset: int
    limit: int
    payload: dict[str, Any]


@dataclass(frozen=True)
class CatalogueSnapshot:
    """A complete upstream catalogue download."""

    pages: tuple[CataloguePage, ...]
    rows: tuple[dict[str, Any], ...]
    products: tuple[dict[str, Any], ...]
    source_total_count: int
    sort: str
    downloaded_at: str

    @property
    def row_count(self) -> int:
        return len(self.rows)

    @property
    def product_count(self) -> int:
        return len(self.products)


def utc_now_iso() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def _unique_items(items: list[Any]) -> list[Any]:
    seen: set[str] = set()
    result: list[Any] = []
    for item in items:
        marker = repr(item)
        if marker not in seen:
            seen.add(marker)
            result.append(item)
    return result


def merge_duplicate_product(existing: dict[str, Any], duplicate: dict[str, Any]) -> dict[str, Any]:
    """Merge duplicate rows for one SKU without losing category/asset information."""

    merged = dict(existing)
    for key, value in duplicate.items():
        if key in {"categories", "assets", "badges"} and isinstance(value, list):
            current = merged.get(key) if isinstance(merged.get(key), list) else []
            merged[key] = _unique_items([*current, *value])
        elif merged.get(key) in (None, "", []) and value not in (None, "", []):
            merged[key] = value
    return merged


def canonical_products(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Deduplicate upstream rows by SKU while preserving first-seen order."""

    products: OrderedDict[str, dict[str, Any]] = OrderedDict()
    for row in rows:
        sku = str(row.get("sku") or "").strip()
        if not sku:
            continue
        if sku in products:
            products[sku] = merge_duplicate_product(products[sku], row)
        else:
            products[sku] = dict(row)
    return list(products.values())


class AldiClient:
    """Small, bounded-retry client for Aldi UK's public product-search endpoint."""

    def __init__(
        self,
        base_url: str = API_URL,
        *,
        timeout: float = 30.0,
        retries: int = 3,
        session_factory: Callable[[], requests.Session] = requests.Session,
    ) -> None:
        self.base_url = base_url
        self.timeout = timeout
        self.retries = retries
        self.session_factory = session_factory
        self._local = threading.local()

    def _session(self) -> requests.Session:
        session = getattr(self._local, "session", None)
        if session is None:
            session = self.session_factory()
            session.headers.update(
                {
                    "Accept": "application/json, application/vnd.api+json",
                    "Accept-Language": "en-GB",
                    "User-Agent": "aldi-data/0.0.1 (+https://github.com/hieudoanm/companion.aldi.co.uk)",
                }
            )
            self._local.session = session
        return session

    def fetch_page(self, offset: int, *, limit: int = DEFAULT_PAGE_SIZE, sort: str = DEFAULT_SORT) -> CataloguePage:
        if limit not in VALID_PAGE_SIZES:
            raise ValueError(f"limit must be one of {sorted(VALID_PAGE_SIZES)}")

        query = urlencode(
            {
                "currency": "GBP",
                "serviceType": "walk-in",
                "limit": limit,
                "offset": offset,
                "sort": sort,
            }
        )
        url = f"{self.base_url}?{query}"
        last_error: Exception | None = None

        for attempt in range(1, self.retries + 1):
            try:
                response = self._session().get(url, timeout=self.timeout)
                if response.status_code == 429 or response.status_code >= 500:
                    raise AldiApiError(f"HTTP {response.status_code}: {response.text[:200]}")
                if response.status_code != 200:
                    raise AldiApiError(f"HTTP {response.status_code}: {response.text[:300]}")
                payload = response.json()
                pagination = payload.get("meta", {}).get("pagination", {})
                if not isinstance(payload.get("data"), list) or "totalCount" not in pagination:
                    raise AldiApiError("response does not contain meta.pagination.totalCount and data[]")
                return CataloguePage(offset=offset, limit=limit, payload=payload)
            except (requests.RequestException, ValueError, AldiApiError) as error:
                last_error = error
                if attempt < self.retries:
                    time.sleep(min(0.5 * attempt, 2.0))

        raise AldiApiError(f"could not fetch catalogue page offset={offset}: {last_error}")


def download_catalogue(
    client: AldiClient | None = None,
    *,
    page_size: int = DEFAULT_PAGE_SIZE,
    sort: str = DEFAULT_SORT,
    concurrency: int = 4,
) -> CatalogueSnapshot:
    """Download every page of the public catalogue with bounded concurrency."""

    if concurrency < 1:
        raise ValueError("concurrency must be at least 1")

    client = client or AldiClient()
    first = client.fetch_page(0, limit=page_size, sort=sort)
    total_count = int(first.payload["meta"]["pagination"]["totalCount"])
    offsets = list(range(page_size, total_count, page_size))
    pages = [first]

    if offsets:
        with ThreadPoolExecutor(max_workers=concurrency) as executor:
            pages.extend(executor.map(lambda offset: client.fetch_page(offset, limit=page_size, sort=sort), offsets))

    pages.sort(key=lambda page: page.offset)
    rows = [row for page in pages for row in page.payload.get("data", []) if isinstance(row, dict)]
    products = canonical_products(rows)

    return CatalogueSnapshot(
        pages=tuple(pages),
        rows=tuple(rows),
        products=tuple(products),
        source_total_count=total_count,
        sort=sort,
        downloaded_at=utc_now_iso(),
    )
