"""Package the browser game and its runtime assets in dist/."""

import argparse
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
FILES = ("index.html", "game.html", "src", "Asset/audio", "Asset/characters",
         "Asset/items", "Asset/objects", "Asset/tiles", "Asset/ui")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=ROOT / "dist")
    parser.add_argument("--zip", action="store_true")
    args = parser.parse_args()
    destination = args.out.resolve()
    if destination == ROOT or destination in ROOT.parents:
        parser.error("Gunakan direktori keluaran tersendiri.")
    if destination.exists() and any(destination.iterdir()):
        if not (destination / "index.html").is_file() or not (destination / "src/main.js").is_file():
            parser.error("Pilih direktori kosong atau hasil publikasi sebelumnya.")

    for name in FILES:
        source = ROOT / name
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        if source.is_dir():
            shutil.copytree(source, target, dirs_exist_ok=True)
        else:
            shutil.copy2(source, target)
    print(f"Informatics Explorer -> {destination}")
    if args.zip:
        print(shutil.make_archive(str(destination), "zip", destination))


if __name__ == "__main__":
    main()
