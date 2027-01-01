import { FilterXSS } from 'xss';

const allowedTags = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
];

const isSafeLink = url => /^(https?:\/\/|mailto:)/i.test(url.trim());

const filter = new FilterXSS({
  whiteList: {
    ...Object.fromEntries(allowedTags.map(tag => [tag, []])),
    a: ['href'],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style'],
  // Returning nothing leaves the decision to the library. An empty text drops the attribute.
  onTagAttr: (tag, name, value) =>
    name === 'href' && !isSafeLink(value) ? '' : undefined,
});

/** Keeps the formatting the editor offers and drops every other tag and attribute. */
export const sanitizeHtml = html => filter.process(html).trim();

/** The words of a sanitised body, for finding hashtags and empty posts. */
export const toPlainText = html =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#?\w+;/g, ' ')
    .trim();

/** Hashtags in the order they appear, each once whatever its case. */
export const findHashtags = html => {
  const tags =
    toPlainText(html).match(/(?<![\p{L}\p{N}_/&#])#[\p{L}\p{M}\p{N}_]+/gu) ??
    [];
  return [...new Map(tags.map(tag => [tag.toLowerCase(), tag])).values()];
};
