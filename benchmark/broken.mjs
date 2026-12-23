import { step } from './reference.mjs';

// Each mock corrupts one observable invariant. Labels are detector self-test oracles.
export const faults = [
  ['duplicate-capture', 'capture-replay', (v, e, before) => {
    if (e.kind === 'capture' && before?.captures.includes(e.capture)) v.captures.push(e.capture);
  }],
  ['duplicate-upload', 'lost-upload-ack', (v, e, before) => {
    if (e.kind === 'upload' && before?.pages.some(p => p.source === e.source)) v.pages.push(v.pages[0]);
  }],
  ['swapped-origin', 'reverse-ocr', v => {
    if (v.pages[1]?.recognized) v.spreads.at(-1).source = v.pages[0].source;
  }],
  ['overwrite-raw', 'edit-overflow', (v, e) => {
    if (e.kind === 'edit') v.pages[0].recognized = e.text;
  }],
  ['truncate', 'edit-overflow', v => {
    v.spreads = v.spreads.filter(p => p.part < 2);
  }],
  ['duplicate-export', 'lost-export-ack', (v, e, before) => {
    if (e.kind === 'export' && before?.exports.length) v.exports.push(v.exports[0]);
  }],
  ['mutable-export', 'shrink-after-export', v => {
    if (v.exports.length) v.exports[0].spreads = v.spreads;
  }],
  ['forget-replay', 'stale-edit-replay', (v, e, before) => {
    if (e.kind === 'edit' && before.applied.includes(e.id)) v.pages[0].text = e.text;
  }]
];

export function broken(corrupt) {
  return (state, event) => {
    const result = step(structuredClone(state), event);
    const view = structuredClone(result.view);
    corrupt(view, event, state);
    return { state: result.state, view };
  };
}
