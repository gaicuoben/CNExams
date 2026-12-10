#!/usr/bin/env python3
"""Validate CNExams JSONL files using the project's minimal v1.0 rules."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Iterable

ID_PATTERN = re.compile(r"^[a-z0-9][a-z0-9._-]{2,127}$")
SOURCE_TYPES = {"official", "scan", "transcribed", "synthetic"}
LICENSE_STATUSES = {"authorized", "unknown", "restricted"}
ANSWER_SOURCES = {"official", "teacher", "publisher", "unknown"}
REVIEW_STATUSES = {"pending", "reviewed", "disputed"}
FIGURE_SOURCES = {"original", "official", "transcribed", "unknown"}

REQUIRED_FIELDS = {
    "schema_version",
    "id",
    "exam",
    "year",
    "province",
    "subject",
    "question_type",
    "content_md",
    "options",
    "answer",
    "analysis",
    "figures",
    "knowledge_points",
    "difficulty",
    "source",
    "quality",
}


class ValidationError(ValueError):
    """Raised when a record does not satisfy the CNExams v1.0 rules."""


def _require(condition: bool, message: str) -> None:
    if not condition:
        raise ValidationError(message)


def _nonempty_string(value: Any, field: str) -> None:
    _require(isinstance(value, str) and bool(value.strip()), f"{field} must be a non-empty string")


def validate_record(record: Any, *, require_authorized: bool = False) -> None:
    """Validate one decoded JSON record.

    Raises:
        ValidationError: if the record is invalid.
    """

    _require(isinstance(record, dict), "record must be a JSON object")
    missing = sorted(REQUIRED_FIELDS - record.keys())
    _require(not missing, f"missing required fields: {', '.join(missing)}")

    _require(record["schema_version"] == "1.0", "schema_version must be '1.0'")
    _nonempty_string(record["id"], "id")
    _require(bool(ID_PATTERN.fullmatch(record["id"])), "id has an invalid format")

    for field in ("exam", "province", "subject", "question_type", "content_md"):
        _nonempty_string(record[field], field)

    year = record["year"]
    _require(isinstance(year, int) and not isinstance(year, bool), "year must be an integer")
    _require(1949 <= year <= 2100, "year must be between 1949 and 2100")

    options = record["options"]
    _require(isinstance(options, list), "options must be an array")
    option_keys: set[str] = set()
    for index, option in enumerate(options):
        _require(isinstance(option, dict), f"options[{index}] must be an object")
        _require("key" in option and "content_md" in option, f"options[{index}] is missing fields")
        _nonempty_string(option["key"], f"options[{index}].key")
        _require(isinstance(option["content_md"], str), f"options[{index}].content_md must be a string")
        _require(option["key"] not in option_keys, f"duplicate option key: {option['key']}")
        option_keys.add(option["key"])

    answer = record["answer"]
    _require(answer is None or isinstance(answer, dict), "answer must be an object or null")
    if answer is not None:
        _require("value" in answer and "source" in answer, "answer is missing value or source")
        _require(answer["value"] is not None, "answer.value must not be null when answer is present")
        _require(answer["source"] in ANSWER_SOURCES, "answer.source has an invalid value")

    _require(record["analysis"] is None or isinstance(record["analysis"], str), "analysis must be a string or null")

    figures = record["figures"]
    _require(isinstance(figures, list), "figures must be an array")
    figure_ids: set[str] = set()
    for index, figure in enumerate(figures):
        _require(isinstance(figure, dict), f"figures[{index}] must be an object")
        for field in ("id", "path", "alt", "source"):
            _require(field in figure, f"figures[{index}] is missing {field}")
        _nonempty_string(figure["id"], f"figures[{index}].id")
        _nonempty_string(figure["path"], f"figures[{index}].path")
        _require(isinstance(figure["alt"], str), f"figures[{index}].alt must be a string")
        _require(figure["source"] in FIGURE_SOURCES, f"figures[{index}].source has an invalid value")
        _require(figure["id"] not in figure_ids, f"duplicate figure id: {figure['id']}")
        figure_ids.add(figure["id"])

    knowledge_points = record["knowledge_points"]
    _require(isinstance(knowledge_points, list), "knowledge_points must be an array")
    _require(all(isinstance(item, str) and item.strip() for item in knowledge_points), "knowledge_points must contain non-empty strings")

    difficulty = record["difficulty"]
    _require(difficulty is None or (isinstance(difficulty, (int, float)) and not isinstance(difficulty, bool)), "difficulty must be a number or null")
    if difficulty is not None:
        _require(0 <= difficulty <= 1, "difficulty must be between 0 and 1")

    source = record["source"]
    _require(isinstance(source, dict), "source must be an object")
    for field in ("url", "source_type", "license_status"):
        _require(field in source, f"source is missing {field}")
    _nonempty_string(source["url"], "source.url")
    _require(source["source_type"] in SOURCE_TYPES, "source.source_type has an invalid value")
    _require(source["license_status"] in LICENSE_STATUSES, "source.license_status has an invalid value")
    if require_authorized:
        _require(source["license_status"] == "authorized", "source.license_status must be 'authorized'")

    quality = record["quality"]
    _require(isinstance(quality, dict), "quality must be an object")
    for field in ("ocr_confidence", "review_status"):
        _require(field in quality, f"quality is missing {field}")
    confidence = quality["ocr_confidence"]
    _require(confidence is None or (isinstance(confidence, (int, float)) and not isinstance(confidence, bool)), "quality.ocr_confidence must be a number or null")
    if confidence is not None:
        _require(0 <= confidence <= 1, "quality.ocr_confidence must be between 0 and 1")
    _require(quality["review_status"] in REVIEW_STATUSES, "quality.review_status has an invalid value")


def iter_records(lines: Iterable[str]) -> Iterable[tuple[int, Any]]:
    """Yield (line_number, decoded_record) for non-empty JSONL lines."""

    for line_number, line in enumerate(lines, start=1):
        stripped = line.strip()
        if not stripped:
            continue
        try:
            yield line_number, json.loads(stripped)
        except json.JSONDecodeError as exc:
            raise ValidationError(f"line {line_number}: invalid JSON: {exc.msg}") from exc


def validate_file(path: Path, *, require_authorized: bool = False) -> tuple[int, int]:
    """Validate a JSONL file and return (record_count, error_count)."""

    errors: list[str] = []
    seen_ids: set[str] = set()
    count = 0

    with path.open("r", encoding="utf-8") as handle:
        for line_number, record in iter_records(handle):
            count += 1
            try:
                validate_record(record, require_authorized=require_authorized)
                record_id = record["id"]
                if record_id in seen_ids:
                    raise ValidationError(f"duplicate id: {record_id}")
                seen_ids.add(record_id)
            except ValidationError as exc:
                errors.append(f"line {line_number}: {exc}")

    for error in errors:
        print(f"ERROR {error}", file=sys.stderr)

    if errors:
        print(f"FAIL {path}: {count} records, {len(errors)} error(s)", file=sys.stderr)
    else:
        print(f"PASS {path}: {count} record(s)")

    return count, len(errors)


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Validate CNExams JSONL data files.")
    parser.add_argument("paths", nargs="+", type=Path, help="JSONL file(s) to validate")
    parser.add_argument(
        "--require-authorized",
        action="store_true",
        help="require every record to have source.license_status=authorized",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    total_records = 0
    total_errors = 0

    for path in args.paths:
        try:
            count, errors = validate_file(path, require_authorized=args.require_authorized)
        except OSError as exc:
            print(f"ERROR {path}: {exc}", file=sys.stderr)
            count, errors = 0, 1
        total_records += count
        total_errors += errors

    if total_errors:
        print(f"FAILED: {total_records} record(s), {total_errors} error(s)", file=sys.stderr)
        return 1

    print(f"OK: {total_records} record(s) validated")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
