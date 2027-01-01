import { Box } from '@chakra-ui/react';
import { toSafeHtml } from '../utils/richText.js';

/** Shows a question written in the editor. */
export const RichText = ({ html }) => (
  <Box
    className="rich-text"
    dangerouslySetInnerHTML={{ __html: toSafeHtml(html) }}
  />
);
