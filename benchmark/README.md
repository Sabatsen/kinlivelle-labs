# VOYAGER-BENCH-01 | Manuscript pipeline correctness

Kinlivelle Labs is an early R&D initiative. This offline engineering exercise makes no claim of registration, program acceptance or model performance.

## Challenge

Build a synchronous JavaScript reducer that preserves the provenance of a synthetic two-page capture through retries, out-of-order recognition, manual edits, reflow and immutable exports. In a future autonomous run, give the engineer the contract and a public test loop. Ask it to implement, run, diagnose and repair its own candidate without changing the evaluator. Evaluate the final candidate separately.

## Reproduce

Use Node.js 22 or 24 with built-ins only. The recorded run used Node 24.15.0. From this directory, run these commands in order to reproduce the lines in [actual.txt](actual.txt).

```sh
node --version
node bench.mjs self-test 20261223
node bench.mjs ./reference.mjs 20261223
```

To evaluate a trusted local implementation, substitute its file path for ./reference.mjs. The optional seed is an unsigned 32-bit integer, default 20261223. [fixtures.mjs](fixtures.mjs) uses a deterministic generator for opaque IDs and synthetic tokens. The 24 expected snapshots specify page associations and chunk boundaries directly, independently of [reference.mjs](reference.mjs). [broken.mjs](broken.mjs) injects eight observable defects. No installs, network, accounts, photos or keys are required.

## Candidate contract

Export `step(state, event)` from an ES module. Return `{ state, view }` synchronously. Initial state is null. Keep all persistent data in JSON-safe state. Five marked interruptions serialize and restore it immediately before replay. A repeated event ID has no further effect, even after intervening changes. Events have a unique string id per logical operation and a kind. Other fields depend on kind.

| Kind | Fields | Effect |
|---|---|---|
| capture | capture | Register each capture ID once in arrival order. |
| upload | capture, source | Append a previously unseen source for a registered capture, preserving upload order. A second source may share that capture. |
| ocr | source, text | For an uploaded page accept only the first recognition. Save the original and initialize editable text. Ignore unknown sources. Equal text does not merge sources. |
| edit | source, text | Replace only current text on a recognized page. Preserve original recognition. Ignore unchanged text. |
| export | none | Append one immutable manifest per revision. A replay of an earlier event cannot export a later revision. |

Revision starts at zero. Each effective upload, recognition or edit increments it once. After every event return exactly this view shape. Arrays preserve order.

```text
{
  captures: [captureId, ...],
  revision: integer,
  pages: [{capture, source, recognized, text}, ...],
  spreads: [{source, part, text}, ...],
  exports: [{revision, spreads}, ...]
}
```

Both text fields on an unread page are null. Its spread has part 0 and empty text. Otherwise split the current text on single ASCII spaces, group consecutive tokens in pairs and join each pair with one space. A final singleton gets its own part. Parts start at zero for each source. Concatenate in page order, remove obsolete parts on shrink, and never change previous exports. These are toy layout rules for this exercise only.

## Scoring and measured baseline

[bench.mjs](bench.mjs) uses strict deep equality of the entire view after each event. Score = matching snapshots / 24. A thrown exception stops the trace and all remaining checkpoints earn zero. Report the first failing label as well as the total because errors can propagate. Exit 0 means full success, 1 means a failed evaluation, 2 means invalid seed or module load failure.

The recorded self-test matched 24/24 reference snapshots and reproduced the fixture and score. It detected 8/8 broken mocks at their expected first failure without aborting. The separate candidate-path smoke test with the same reference matched 24/24. A second run produced identical output. These numbers measure the harness and its authored controls only. No independent engineering agent or model was evaluated.

## Limits and proposed longitudinal comparison

One public sequence tests logical retries. Different seeds vary data, not event order. A JSON round trip does not terminate the process or simulate concurrent writes, torn storage or real transport. The harness compares manifest contents, not rendered files, image quality or OCR accuracy. Public fixtures and solutions permit hardcoding.

Next, create a versioned hidden suite with independently specified event orders, including replay of an old export before the newer revision has been exported. Freeze task text, evaluator, held-out traces, runtime, time and tool budgets. Keep solutions and hidden cases outside the agent workspace. For each model version run repeated fresh attempts on the same cases. Record first and final checkpoint scores, fraction of fully passing traces, regressions, repair iterations and elapsed time. Report per-attempt results and spread separately from harness controls. Re-run prior candidates when changing the suite.

## Security and logs

Use only reviewed synthetic inputs. The runner imports candidate code directly with the calling process's privileges. This directory provides no OS isolation. Never run untrusted output here. For future agent trials use a disposable, network-disabled environment with no credentials or host mounts, a read-only evaluator and external resource limits. The runner emits fixed labels, counts and seed, suppressing exception text. Candidate code can print arbitrary data. Keep only allowlisted metrics and labels, discard raw streams, and exclude paths, payloads, environment variables, personal data and secrets from shared records.
