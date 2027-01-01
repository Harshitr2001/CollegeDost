/** Matches the text anywhere, ignoring case. Special characters are searched for as they are. */
export const contains = text => ({
  $regex: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  $options: 'i',
});

/** Query values can arrive as arrays or objects. Only text is used. */
export const queryText = value =>
  typeof value === 'string' ? value.trim().slice(0, 100) : '';
