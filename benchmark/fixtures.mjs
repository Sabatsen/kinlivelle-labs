// Hand-specified expected pages and chunks. No candidate or reference imports.
export function fixtures(seed) {
  let n = seed;
  const id = prefix => {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return prefix + n.toString(16).padStart(8, '0');
  };
  const c = id('c'), d = id('c'), a = id('s'), b = id('s'), z = id('s');
  const raw = 'mix ' + id('t');
  const long = 'fold ' + id('t');
  const page = (capture, source, recognized, text, ...parts) => ({
    record: { capture, source, recognized, text },
    chunks: parts.map((text, part) => ({ source, part, text }))
  });
  const A = page(c, a, null, null, '');
  const B = page(c, b, null, null, '');
  const Z = page(d, z, null, null, '');
  const readB = page(c, b, raw, raw, raw);
  const readA = page(c, a, raw, raw, raw);
  const edited = page(c, a, raw, long + ' then rest cool', long, 'then rest', 'cool');
  const short = page(c, a, raw, 'cool', 'cool');
  const exact = page(c, b, raw, 'heat stir wait serve', 'heat stir', 'wait serve');
  const spreads = pages => pages.flatMap(p => p.chunks);
  const first = { revision: 5, spreads: spreads([edited, readB]) };
  const second = { revision: 8, spreads: spreads([short, exact, Z]) };
  const rows = [];
  let captures = [c];
  function check(label, event, revision, pages, exports = [], restart = false) {
    rows.push({ label, event, restart, expected: {
      captures, revision, pages: pages.map(p => p.record), spreads: spreads(pages), exports
    } });
  }
  const event = (kind, source, text, capture) =>
    ({ id: id('e'), kind, source, text, capture });
  const capture = key => event('capture', undefined, undefined, key);
  const upload = (key, source) => event('upload', source, undefined, key);
  const start = capture(c), send = upload(c, a), read = event('ocr', a, raw);
  const change = event('edit', a, edited.record.text), publish = event('export');
  check('capture', start, 0, []);
  check('capture-replay', start, 0, []);
  check('recapture-same-key', capture(c), 0, []);
  check('upload-left', send, 1, [A]);
  check('lost-upload-ack', send, 1, [A], [], true);
  check('upload-new-request', upload(c, a), 1, [A]);
  check('upload-right', upload(c, b), 2, [A, B]);
  check('reverse-ocr', event('ocr', b, raw), 3, [A, readB]);
  check('equal-text-distinct-sources', read, 4, [readA, readB]);
  check('edit-overflow', change, 5, [edited, readB]);
  check('late-ocr', event('ocr', a, 'obsolete'), 5, [edited, readB]);
  check('restart-ocr-replay', read, 5, [edited, readB], [], true);
  check('first-manifest', publish, 5, [edited, readB], [first]);
  check('lost-export-ack', publish, 5, [edited, readB], [first], true);
  check('shrink-after-export', event('edit', a, 'cool'), 6, [short, readB], [first]);
  check('stale-edit-replay', change, 6, [short, readB], [first], true);
  captures = [c, d];
  check('second-capture', capture(d), 6, [short, readB], [first]);
  check('unrecognized-page', upload(d, z), 7, [short, readB, Z], [first]);
  check('foreign-source', event('ocr', id('x'), raw), 7, [short, readB, Z], [first]);
  check('exact-overflow', event('edit', b, exact.record.text), 8, [short, exact, Z], [first]);
  check('no-op-edit', event('edit', b, exact.record.text), 8, [short, exact, Z], [first]);
  check('second-manifest', event('export'), 8, [short, exact, Z], [first, second]);
  check('same-revision-export', event('export'), 8, [short, exact, Z], [first, second]);
  check('old-export-replay', publish, 8, [short, exact, Z], [first, second], true);
  return JSON.parse(JSON.stringify(rows));
}
