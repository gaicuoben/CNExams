.PHONY: check validate test

check: validate test

validate:
	python tools/validate.py data/samples/sample.jsonl

test:
	python -m unittest discover -s tests -v
