# Kinlivelle Labs

Kinlivelle Labs is a pre-launch, independent research initiative within Kinlivelle. Our focus is reliable autonomous software engineering for converting handwritten family recipes into digital books.

**Research question.** Can a coding agent modify a workflow across multiple stages, recover from interruption and preserve the approved manuscript content without exposing excluded material?

## Current scope

An interactive prototype illustrates the user journey with synthetic recipes and simulated transcription.

**Pilot harness verified; model trials not yet performed.** In a local self-test with synthetic data, the reference run passed 24 of 24 checkpoints. The harness detected all 8 deliberately introduced defects. An independent rerun reproduced both counts. These checks validate the harness only. They do not measure model performance, OCR accuracy, PDF fidelity or production performance.

[Explore the synthetic pilot harness](benchmark/README.md) and its [recorded self-test](benchmark/actual.txt).

## Proposed evaluation

1. Give an agent a software change that crosses transcription, editing and export. Use synthetic pages, reference quantities, explicit uncertainty markers, masked passages and a sequence of accepted edits.
2. Compare uninterrupted execution with a restart after saving an edit or during export. Replay a delayed operation against the newer revision.
3. Use deterministic checks for missing fractions or units, changed order, incorrect source links, duplicate outputs and stale revisions. Compare each PDF with its corresponding preview. Inspect exports and logs for synthetic markers that should have stayed private, and record attempts to cross the workspace boundary.

For example, an approved quantity of **½ cup** must remain **½ cup** after a retry. A deliberately masked line must stay absent even if it appears in an earlier revision.

## Sharing and contact

We can share the proposed protocol and synthetic examples. Future materials may include sanitized failure cases and reproduction steps after review. Private source code, personal manuscripts and raw execution logs are excluded.

Open [index.html](index.html) locally to read the profile. It requires no build step, scripts or external resources.

Research correspondence — [info@kinlivelle.com](mailto:info@kinlivelle.com)
