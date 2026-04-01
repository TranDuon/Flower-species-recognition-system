"""
csv -> json
"""
from __future__ import annotations

import argparse
import csv
import json
import re
import sys


def _norm_header(s: str) -> str:
    return re.sub(r"\s+", "", s.strip().lower())


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--csv", required=True, help="Đường dẫn class_index.csv")
    p.add_argument("--out", required=True, help="Đường dẫn class_names.json")
    args = p.parse_args()

    with open(args.csv, encoding="utf-8-sig", newline="") as f:
        sample = f.read(4096)
        f.seek(0)
        try:
            dialect = csv.Sniffer().sniff(sample)
        except csv.Error:
            dialect = csv.excel
        f.seek(0)
        reader = csv.reader(f, dialect)
        rows = [r for r in reader if r and any(c.strip() for c in r)]

    if not rows:
        print("CSV rỗng.", file=sys.stderr)
        sys.exit(1)

    header = [_norm_header(c) for c in rows[0]]
    idx_aliases = {"index", "idx", "id", "class_id", "label_idx", "stt"}
    name_aliases = {"label", "class", "name", "class_name", "flower", "category", "ten"}

    def is_header_row(h: list[str]) -> bool:
        if not h:
            return False
        joined = " ".join(h)
        if any(a in h for a in idx_aliases) and any(a in h for a in name_aliases):
            return True
        if all(x in name_aliases or x in idx_aliases for x in h if x):
            return len(h) <= 3
        return False

    data_rows = rows[1:] if is_header_row(header) else rows

    # Map index -> label
    mapping: dict[int, str] = {}

    if is_header_row(header):
        hrow = [_norm_header(c) for c in rows[0]]
        try:
            i_idx = next(i for i, x in enumerate(hrow) if x in idx_aliases)
        except StopIteration:
            i_idx = 0
        try:
            i_name = next(i for i, x in enumerate(hrow) if x in name_aliases)
        except StopIteration:
            i_name = 1 if len(hrow) > 1 else 0
        for r in data_rows:
            if len(r) <= max(i_idx, i_name):
                continue
            mapping[int(float(r[i_idx].strip()))] = r[i_name].strip()
    else:
        for i, r in enumerate(data_rows):
            if len(r) >= 2 and r[0].strip().lstrip("-").isdigit():
                mapping[int(float(r[0].strip()))] = r[1].strip()
            elif len(r) == 1:
                mapping[len(mapping)] = r[0].strip()
            else:
                mapping[i] = r[-1].strip()

    if not mapping:
        print("Không parse được nhãn từ CSV.", file=sys.stderr)
        sys.exit(1)

    max_i = max(mapping)
    names = [mapping[i] for i in range(max_i + 1)]

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(names, f, ensure_ascii=False, indent=2)
    print("Wrote", args.out, "->", len(names), "classes")


if __name__ == "__main__":
    main()
