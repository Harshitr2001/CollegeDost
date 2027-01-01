import DOMPurify from 'dompurify';

// The server already cleans every question. This protects the page from anything stored before.
const purifier = DOMPurify();

purifier.addHook('afterSanitizeAttributes', node => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank');
    node.setAttribute('rel', 'noopener noreferrer nofollow');
  }
});

const ALLOWED_TAGS = [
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
  'a',
];

export const toSafeHtml = html =>
  purifier.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR: ['href'] });

/** One line of plain text, for previews. */
export const toPreview = html => {
  const spaced = html.replace(/<\/(p|li|blockquote|pre)>|<br>/g, ' ');
  const text = new DOMParser().parseFromString(spaced, 'text/html').body;
  return text.textContent.trim();
};
