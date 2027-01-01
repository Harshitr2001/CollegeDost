import {
  Box,
  Button,
  Flex,
  HStack,
  IconButton,
  Stack,
  Text,
  Textarea,
} from '@chakra-ui/react';
import { useState } from 'react';
import { RiDeleteBinLine } from 'react-icons/ri';
import { useDispatch } from 'react-redux';
import { addAnswer, deleteAnswer } from '../../api/posts.js';
import { useAction } from '../../hooks/useAction.js';
import { postChanged } from '../../store/postsSlice.js';
import { timeAgo } from '../../utils/format.js';
import { Avatar, UserLink } from '../People.jsx';

const PREVIEW_COUNT = 2;

const Answer = ({ answer, onDelete, isPending }) => (
  <HStack align="start" gap="3">
    <Avatar user={answer.postedBy} size="8" />
    <Box bg="bg.subtle" rounded="lg" px="3" py="2" flex="1" minW="0">
      <Flex justify="space-between" gap="2">
        <Text fontSize="sm">
          <UserLink user={answer.postedBy} />{' '}
          <Text as="span" fontSize="xs" color="fg.muted">
            {timeAgo(answer.createdAt)}
          </Text>
        </Text>
        {answer.canDelete && (
          <IconButton
            size="2xs"
            variant="ghost"
            color="fg.muted"
            aria-label={`Delete the answer of ${answer.postedBy.name}`}
            onClick={onDelete}
            disabled={isPending}
          >
            <RiDeleteBinLine />
          </IconButton>
        )}
      </Flex>
      <Text fontSize="sm" whiteSpace="pre-wrap" overflowWrap="anywhere">
        {answer.text}
      </Text>
    </Box>
  </HStack>
);

const AnswerForm = ({ post, onDone }) => {
  const dispatch = useDispatch();
  const [submit, isPending] = useAction(addAnswer);

  const handleSubmit = async event => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('text');
    const result = await submit({ post, text });
    if (!result) return;
    dispatch(postChanged(result.post));
    onDone();
  };

  return (
    <form onSubmit={handleSubmit}>
      <Textarea
        name="text"
        rows={3}
        required
        maxLength={2000}
        autoFocus
        placeholder="Write your answer"
        aria-label="Your answer"
      />
      <HStack mt="2" justify="flex-end">
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button size="sm" type="submit" loading={isPending}>
          Post answer
        </Button>
      </HStack>
    </form>
  );
};

export const Answers = ({ post, isWriting, onDone }) => {
  const dispatch = useDispatch();
  const [showAll, setShowAll] = useState(false);
  const [remove, isPending] = useAction(deleteAnswer);

  const handleDelete = async answerId => {
    const result = await remove({ post, answerId });
    if (result) dispatch(postChanged(result.post));
  };
  const handleDone = () => {
    setShowAll(true);
    onDone();
  };

  const { answers } = post;
  const visible = showAll ? answers : answers.slice(0, PREVIEW_COUNT);
  if (!answers.length && !isWriting) return null;

  return (
    <Stack gap="3" mt="4">
      {visible.map(answer => (
        <Answer
          key={answer._id}
          answer={answer}
          onDelete={() => handleDelete(answer._id)}
          isPending={isPending}
        />
      ))}
      {visible.length < answers.length && (
        <Button
          size="xs"
          variant="ghost"
          alignSelf="flex-start"
          onClick={() => setShowAll(true)}
        >
          Show all {answers.length} answers
        </Button>
      )}
      {isWriting && <AnswerForm post={post} onDone={handleDone} />}
    </Stack>
  );
};
