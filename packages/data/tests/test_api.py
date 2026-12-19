from aldi_data.api import canonical_products, merge_duplicate_product


def test_canonical_products_deduplicates_and_merges_categories():
    first = {
        "sku": "1",
        "name": "Milk",
        "categories": [{"id": "1", "name": "Chilled Food"}],
        "assets": [{"url": "one", "assetType": "FR01"}],
        "badges": ["fresh"],
    }
    duplicate = {
        "sku": "1",
        "name": "Milk",
        "categories": [
            {"id": "1", "name": "Chilled Food"},
            {"id": "2", "name": "Milk"},
        ],
        "assets": [{"url": "one", "assetType": "FR01"}, {"url": "two", "assetType": "FR02"}],
        "badges": ["fresh", "online"],
    }

    products = canonical_products([first, duplicate])

    assert len(products) == 1
    assert [category["name"] for category in products[0]["categories"]] == ["Chilled Food", "Milk"]
    assert [asset["url"] for asset in products[0]["assets"]] == ["one", "two"]
    assert products[0]["badges"] == ["fresh", "online"]


def test_merge_duplicate_fills_missing_scalar_values():
    merged = merge_duplicate_product(
        {"sku": "1", "name": "Milk", "brandName": None},
        {"sku": "1", "name": "Milk", "brandName": "COWBELLE"},
    )

    assert merged["brandName"] == "COWBELLE"
