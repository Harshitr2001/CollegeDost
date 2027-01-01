import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const color = value => ({ value });
const font = { value: 'Poppins, system-ui, sans-serif' };

const config = defineConfig({
  globalCss: {
    html: { colorPalette: 'brand' },
    body: { minHeight: '100vh' },
    // Radio buttons shown as pictures: hidden from view, still there for keyboards and readers.
    '.avatar-option': { position: 'absolute', opacity: 0 },
    // User-written questions, in the page and in the editor.
    '.rich-text': {
      overflowWrap: 'anywhere',
      whiteSpace: 'pre-wrap',
      '& p + p, & p + ul, & p + ol, & ul + p, & ol + p': { marginTop: '2' },
      '& ul, & ol': { paddingInlineStart: '6' },
      '& ul': { listStyle: 'disc' },
      '& ol': { listStyle: 'decimal' },
      '& a': { color: 'brand.fg', textDecoration: 'underline' },
      '& blockquote': {
        borderInlineStart: '3px solid',
        borderColor: 'brand.emphasized',
        paddingInlineStart: '3',
        color: 'fg.muted',
      },
      '& code': {
        fontFamily: 'mono',
        fontSize: '0.9em',
        background: 'bg.muted',
        borderRadius: 'sm',
        paddingInline: '1',
      },
      '& pre': {
        background: 'bg.muted',
        borderRadius: 'md',
        padding: '3',
        overflowX: 'auto',
      },
    },
  },
  theme: {
    tokens: {
      fonts: { heading: font, body: font },
      colors: {
        navy: color('#184e77'),
        teal: color('#52b69a'),
        lime: color('#d9ed92'),
        ink: color('#0f2f47'),
      },
    },
    semanticTokens: {
      colors: {
        bg: {
          DEFAULT: color('#f1f7f4'),
          subtle: color('#f7faf9'),
          muted: color('#e6efec'),
          panel: color('#ffffff'),
        },
        fg: {
          DEFAULT: color('#14303f'),
          muted: color('#4a6270'),
          subtle: color('#5f7683'),
        },
        border: {
          DEFAULT: color('#d3e0db'),
          emphasized: color('#a9bfb8'),
        },
        brand: {
          solid: color('#1a6b93'),
          contrast: color('#ffffff'),
          fg: color('#175f83'),
          subtle: color('#e0f0ef'),
          muted: color('#c6e2e0'),
          emphasized: color('#76c893'),
          focusRing: color('#168aad'),
        },
      },
    },
  },
});

export const system = createSystem(defaultConfig, config);
