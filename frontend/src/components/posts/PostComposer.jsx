import { Box, Button, HStack, Image, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { RiImageAddLine } from 'react-icons/ri';
import { useDispatch } from 'react-redux';
import { createPost } from '../../api/posts.js';
import { useAction } from '../../hooks/useAction.js';
import { usePreviewUrl } from '../../hooks/usePreviewUrl.js';
import { postAdded } from '../../store/postsSlice.js';
import { Card } from '../Card.jsx';
import { FileButton } from '../fields.jsx';
import { RichTextEditor, useRichTextEditor } from '../RichTextEditor.jsx';

export const PostComposer = ({ feed }) => {
  const dispatch = useDispatch();
  const [photo, setPhoto] = useState(null);
  const preview = usePreviewUrl(photo);
  const [submit, isPending] = useAction(createPost);
  const editor = useRichTextEditor({
    label: 'Your question',
    placeholder:
      'Write a new question here. Add #hashtags to help others find it.',
  });

  const handleSubmit = async event => {
    event.preventDefault();
    const result = await submit({ feed, body: editor.getHTML(), photo });
    if (!result) return;
    dispatch(postAdded(result.post));
    editor.commands.clearContent();
    setPhoto(null);
  };

  return (
    <Card as="form" onSubmit={handleSubmit}>
      <RichTextEditor editor={editor} />
      {photo && (
        <HStack mt="3">
          <Image src={preview} alt="" h="20" rounded="md" />
          <Box minW="0">
            <Text fontSize="sm" truncate>
              {photo.name}
            </Text>
            <Button size="xs" variant="ghost" onClick={() => setPhoto(null)}>
              Remove photo
            </Button>
          </Box>
        </HStack>
      )}
      <HStack mt="3" justify="space-between">
        <FileButton
          accept="image/png,image/jpeg,image/webp,image/gif"
          onPick={setPhoto}
        >
          <RiImageAddLine /> {photo ? 'Change photo' : 'Add photo'}
        </FileButton>
        <Button type="submit" size="sm" px="6" loading={isPending}>
          Post
        </Button>
      </HStack>
    </Card>
  );
};
