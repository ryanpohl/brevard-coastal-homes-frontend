import { isValidElement } from 'react';

/**
 * Plain text of a JSX answer (strings, numbers, arrays and elements' children),
 * for FAQPage structured data built from the visible "Living in …" Q&A.
 */
export function jsxText(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(jsxText).join('');
  if (isValidElement(node)) return jsxText(node.props?.children);
  return '';
}

/** [{ q, a: JSX }] → [{ q, a: text }] with whitespace collapsed. */
export function qaText(items) {
  return items.map((it) => ({ q: it.q, a: jsxText(it.a).replace(/\s+/g, ' ').trim() }));
}
