# Reproduce the chunk-quality experiment

The [chunking guide](https://qdrant.tech/documentation/search-design/chunking/) compares seven splitting configurations under the same retrieved-text budget. This package runs the comparison against an isolated Qdrant server.

## Run the comparison

Install Docker and [uv](https://docs.astral.sh/uv/). Run the commands from the extracted directory, which contains [run.py](run.py) and [run.py.lock](run.py.lock). The runner uses Python 3.12 and downloads the pinned model and input data.

```sh
IMAGE=qdrant/qdrant@sha256:9bfc89f9914fc14876a88c05270685921a55b8877b254a98bcc1cc2f0a424cd2
docker run --detach --rm --name chunk-quality-demo \
  --publish 127.0.0.1:16338:6333 "$IMAGE"

uv run --locked --script run.py --output rerun

docker stop chunk-quality-demo
```

Use a fresh container for each run and stop it even if the run fails. If port 16338 is already in use, choose another local port and pass its URL with `--qdrant-url`. The runner writes the summary, source data, per-question evidence, and metadata to `rerun/`.

## Reproduce the confidence intervals

Run `python3 paired_bootstrap.py` to reproduce the guide's confidence intervals from the bundled results. To resample the results of a fresh run, use `python3 paired_bootstrap.py --results rerun`.

The saved files contain the question IDs, recall, and full-evidence fields used by the bootstrap. The [summary CSV](results/summary.csv) and [run metadata](results/run-metadata.json) describe the same saved run.

## Inputs and provenance

- Corpus: Chroma's complete State of the Union 2024 transcript, pinned at
  [commit e708410](https://github.com/brandonstarxel/chunking_evaluation/tree/e708410d1c61cb76a85cd9d433630ef89b9c6b85).
- Questions: all 76 rows with `corpus_id == "state_of_the_union"`, in original
  CSV order. Their 95 published reference spans are verified by exact source
  slicing. No questions or labels are generated during this run.
- The original corpus, full 472-question CSV, and repository MIT license are
  retained as downloaded. SHA-256 hashes and raw download URLs are recorded in
  `run-metadata.json`. The full CSV is about 236 KB.
- Chroma generated and filtered these annotations with an LLM. They are not
  human-authored or exhaustive relevance judgments. Other valid evidence can be
  absent from the labels. See the [report](https://www.trychroma.com/research/evaluating-chunking).
- The original speech is government-produced material; see the archived
  [White House copyright policy](https://bidenwhitehouse.archives.gov/copyright/).

This is one historical speech and a small synthetic question set. Results do
not establish a universally best chunker or the factual accuracy of statements
made in the speech.

For the separate annotation-only time-window check, see [the temporal experiment](README-temporal.md).

## Rebuild the download

In the docs checkout, run `python3 build_bundle.py` from this source directory after updating the experiment files. Commit the regenerated archive in `static/guides_data/chunking/` with the source changes.
