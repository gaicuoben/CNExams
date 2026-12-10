from __future__ import annotations

import copy
import json
import unittest
from pathlib import Path

from tools.validate import ValidationError, validate_file, validate_record


ROOT = Path(__file__).resolve().parents[1]
SAMPLE_PATH = ROOT / "data" / "samples" / "sample.jsonl"


def load_sample() -> dict:
    with SAMPLE_PATH.open("r", encoding="utf-8") as handle:
        return json.loads(handle.readline())


class ValidateRecordTests(unittest.TestCase):
    def test_sample_record_is_valid(self) -> None:
        validate_record(load_sample())

    def test_missing_required_field_is_rejected(self) -> None:
        record = load_sample()
        del record["subject"]
        with self.assertRaises(ValidationError):
            validate_record(record)

    def test_duplicate_option_key_is_rejected(self) -> None:
        record = load_sample()
        record["options"][1]["key"] = record["options"][0]["key"]
        with self.assertRaises(ValidationError):
            validate_record(record)

    def test_unknown_license_can_be_rejected_by_policy(self) -> None:
        record = load_sample()
        record["source"]["license_status"] = "unknown"
        validate_record(record)
        with self.assertRaises(ValidationError):
            validate_record(record, require_authorized=True)

    def test_unknown_answer_is_allowed_as_null(self) -> None:
        record = load_sample()
        record["answer"] = None
        validate_record(record)

    def test_year_out_of_range_is_rejected(self) -> None:
        record = load_sample()
        record["year"] = 1800
        with self.assertRaises(ValidationError):
            validate_record(record)


class ValidateFileTests(unittest.TestCase):
    def test_sample_file_passes(self) -> None:
        count, errors = validate_file(SAMPLE_PATH)
        self.assertEqual(count, 2)
        self.assertEqual(errors, 0)

    def test_duplicate_ids_are_reported(self) -> None:
        record = copy.deepcopy(load_sample())
        text = json.dumps(record, ensure_ascii=False) + "\n" + json.dumps(record, ensure_ascii=False) + "\n"
        from tempfile import NamedTemporaryFile

        with NamedTemporaryFile("w", suffix=".jsonl", encoding="utf-8", delete=False) as handle:
            handle.write(text)
            temp_path = Path(handle.name)
        try:
            count, errors = validate_file(temp_path)
            self.assertEqual(count, 2)
            self.assertEqual(errors, 1)
        finally:
            temp_path.unlink(missing_ok=True)


if __name__ == "__main__":
    unittest.main()
