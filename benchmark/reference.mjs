// Trusted reference reducer. All state survives an ordinary JSON round trip.
export function step(state, event) {
  const s = state ?? { captures: [], pages: [], revision: 0, applied: [], exports: [] };
  const e = event;
  if (!s.applied.includes(e.id)) {
    s.applied.push(e.id);
    const page = s.pages.find(p => p.source === e.source);
    if (e.kind === 'capture' && !s.captures.includes(e.capture)) {
      s.captures.push(e.capture);
    } else if (e.kind === 'upload' && !page && s.captures.includes(e.capture)) {
      s.pages.push({ capture: e.capture, source: e.source, recognized: null, text: null });
      s.revision++;
    } else if (e.kind === 'ocr' && page && page.recognized === null) {
      page.recognized = e.text;
      page.text = e.text;
      s.revision++;
    } else if (e.kind === 'edit' && page && page.recognized !== null && page.text !== e.text) {
      page.text = e.text;
      s.revision++;
    } else if (e.kind === 'export' && !s.exports.some(x => x.revision === s.revision)) {
      s.exports.push({ revision: s.revision, spreads: layout(s.pages) });
    }
  }
  const { captures, pages, revision, exports } = s;
  return { state: s, view: { captures, pages, revision, spreads: layout(pages), exports } };
}

function layout(pages) {
  return pages.flatMap(({ source, text }) => {
    const tokens = text === null ? [] : text.split(' ');
    const parts = [];
    for (let i = 0; i < tokens.length || i === 0; i += 2) {
      parts.push({ source, part: i / 2, text: tokens.slice(i, i + 2).join(' ') });
    }
    return parts;
  });
}
