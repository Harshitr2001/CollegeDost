import { Box, HStack, IconButton } from '@chakra-ui/react';
import { Placeholder } from '@tiptap/extensions';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  RiBold,
  RiCodeBoxLine,
  RiDoubleQuotesL,
  RiItalic,
  RiListOrdered,
  RiListUnordered,
  RiStrikethrough,
  RiUnderline,
} from 'react-icons/ri';

// "name" is how the editor calls the format, "command" is what switches it.
const tools = [
  { name: 'bold', command: 'toggleBold', label: 'Bold', icon: RiBold },
  { name: 'italic', command: 'toggleItalic', label: 'Italic', icon: RiItalic },
  {
    name: 'underline',
    command: 'toggleUnderline',
    label: 'Underline',
    icon: RiUnderline,
  },
  {
    name: 'strike',
    command: 'toggleStrike',
    label: 'Strikethrough',
    icon: RiStrikethrough,
  },
  {
    name: 'bulletList',
    command: 'toggleBulletList',
    label: 'Bullet list',
    icon: RiListUnordered,
  },
  {
    name: 'orderedList',
    command: 'toggleOrderedList',
    label: 'Numbered list',
    icon: RiListOrdered,
  },
  {
    name: 'blockquote',
    command: 'toggleBlockquote',
    label: 'Quote',
    icon: RiDoubleQuotesL,
  },
  {
    name: 'codeBlock',
    command: 'toggleCodeBlock',
    label: 'Code',
    icon: RiCodeBoxLine,
  },
];

const Toolbar = ({ editor }) => {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) =>
      Object.fromEntries(
        tools.map(({ name }) => [name, current.isActive(name)])
      ),
  });

  return (
    <HStack
      role="toolbar"
      aria-label="Formatting"
      gap="0.5"
      p="1"
      borderBottomWidth="1px"
      wrap="wrap"
    >
      {tools.map(({ name, command, label, icon: Icon }) => (
        <IconButton
          key={name}
          size="xs"
          variant={active[name] ? 'subtle' : 'ghost'}
          aria-label={label}
          aria-pressed={active[name]}
          title={label}
          // Keeps the cursor in the text, so typing goes on without a gap.
          onMouseDown={event => event.preventDefault()}
          onClick={() => editor.chain().focus()[command]().run()}
        >
          <Icon />
        </IconButton>
      ))}
    </HStack>
  );
};

/** Typed and pasted web addresses become links on their own. */
export const useRichTextEditor = ({ label, placeholder }) =>
  useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        horizontalRule: false,
        link: { openOnClick: false, protocols: ['mailto'] },
      }),
      Placeholder.configure({ placeholder }),
    ],
    editorProps: {
      attributes: {
        class: 'rich-text',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
      },
    },
  });

export const RichTextEditor = ({ editor }) => (
  <Box
    borderWidth="1px"
    rounded="lg"
    _focusWithin={{ borderColor: 'brand.focusRing', borderWidth: '1px' }}
    css={{
      '& .tiptap': {
        minHeight: '24',
        maxHeight: '80',
        overflowY: 'auto',
        padding: '3',
        outline: 'none',
      },
      '& .tiptap .is-editor-empty:first-of-type::before': {
        content: 'attr(data-placeholder)',
        color: 'fg.subtle',
        float: 'left',
        height: '0',
        pointerEvents: 'none',
      },
    }}
  >
    <Toolbar editor={editor} />
    <EditorContent editor={editor} />
  </Box>
);
