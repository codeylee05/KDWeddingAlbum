'''THIS FILE GENERATES A JSON CATALOGUE OF THE WEDDING PHOTOS. IT IS NOT USED IN THE FINAL PROJECT.'''

import json
from pathlib import Path
from urllib.parse import quote

BASE_URL = "https://pub-e73c23794e83448bbc5e4d7dcce9f82d.r2.dev"

INPUT_DIR = Path("WeddingPhotos/white_originals")
OUTPUT_FILE = Path("white_photos.json")

files = sorted(
    file for file in INPUT_DIR.iterdir()
    if file.is_file() and file.suffix.lower() in [".jpg", ".jpeg", ".png"]
)

photos = []

for index, file in enumerate(files, start=1):
    photos.append({
        "id": f"white-photo-{index:03}",
        "order": index,
        "original": f"{BASE_URL}/white_originals/{quote(file.name)}"
    })

data = {
    "photos": photos
}

with OUTPUT_FILE.open("w", encoding="utf-8") as output:
    json.dump(data, output, indent=4, ensure_ascii=False)

print(f"Generated {len(photos)} photo entries.")
print(f"Saved to: {OUTPUT_FILE.resolve()}")

if files:
    print(f"First file: {files[0].name}")
    print(f"Last file: {files[-1].name}")
