"""Aldi UK catalogue ingestion and SQLite persistence."""

from .api import AldiClient, CatalogueSnapshot, download_catalogue
from .db import DEFAULT_DB_PATH, sync_database

__all__ = [
    "AldiClient",
    "CatalogueSnapshot",
    "DEFAULT_DB_PATH",
    "download_catalogue",
    "sync_database",
]
