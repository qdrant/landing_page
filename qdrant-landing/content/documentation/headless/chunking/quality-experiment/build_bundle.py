"""Build the downloadable archive from the guide's experiment sources."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

SOURCE = Path(__file__).resolve().parent
SITE = SOURCE.parents[4]
OUTPUT = SITE / "static/guides_data/chunking/chunking-quality-experiment.zip"
FILES = (
    "README.md",
    "README-temporal.md",
    "paired_bootstrap.py",
    "run.py",
    "run.py.lock",
    "temporal.py",
    "temporal.py.lock",
    "results/fixed_128_0-queries.json",
    "results/fixed_128_32-queries.json",
    "results/recursive_128_0-queries.json",
    "results/semantic_128_0-queries.json",
    "results/run-metadata.json",
    "results/summary.csv",
    "results/temporal-results.json",
)


def main() -> None:
    files = [(name, (SOURCE / name).read_bytes()) for name in FILES]
    with ZipFile(OUTPUT, "w") as bundle:
        for name, content in files:
            entry = ZipInfo(f"chunking-quality-experiment/{name}")
            entry.external_attr = 0o644 << 16
            bundle.writestr(entry, content, compress_type=ZIP_DEFLATED, compresslevel=9)


if __name__ == "__main__":
    main()
