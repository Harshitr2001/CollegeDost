import {
  Box,
  Button,
  Flex,
  HStack,
  Image,
  Link as ChakraLink,
} from '@chakra-ui/react';
import { useState } from 'react';
import {
  RiDeleteBinLine,
  RiFlagLine,
  RiQuestionAnswerLine,
  RiThumbDownFill,
  RiThumbDownLine,
  RiThumbUpFill,
  RiThumbUpLine,
} from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router';
import { mediaUrl } from '../../api/client.js';
import { deletePost, reportPost, voteOnPost } from '../../api/posts.js';
import { useAction } from '../../hooks/useAction.js';
import { postChanged, postRemoved } from '../../store/postsSlice.js';
import { selectUser } from '../../store/sessionSlice.js';
import { hashtagUrl } from '../../utils/hashtags.js';
import { Card } from '../Card.jsx';
import { ConfirmButton } from '../ConfirmButton.jsx';
import { Byline } from '../People.jsx';
import { RichText } from '../RichText.jsx';
import { Answers } from './Answers.jsx';

const VoteButton = ({
  label,
  count,
  isActive,
  icon: Icon,
  onClick,
  disabled,
}) => (
  <Button
    size="sm"
    variant={isActive ? 'subtle' : 'ghost'}
    aria-label={`${label}, ${count}`}
    aria-pressed={isActive}
    onClick={onClick}
    disabled={disabled}
  >
    <Icon /> {count}
  </Button>
);

const Votes = ({ post }) => {
  const dispatch = useDispatch();
  const [submit, isPending] = useAction(voteOnPost);
  const isLiked = post.myVote === 'like';
  const isDisliked = post.myVote === 'dislike';

  const toggle = async vote => {
    const next = post.myVote === vote ? 'none' : vote;
    const result = await submit({ post, vote: next });
    if (result) dispatch(postChanged(result.post));
  };

  return (
    <>
      <VoteButton
        label="Like"
        count={post.likeCount}
        isActive={isLiked}
        icon={isLiked ? RiThumbUpFill : RiThumbUpLine}
        onClick={() => toggle('like')}
        disabled={isPending}
      />
      <VoteButton
        label="Dislike"
        count={post.dislikeCount}
        isActive={isDisliked}
        icon={isDisliked ? RiThumbDownFill : RiThumbDownLine}
        onClick={() => toggle('dislike')}
        disabled={isPending}
      />
    </>
  );
};

const DeleteButton = ({ post }) => {
  const dispatch = useDispatch();
  const [remove, isPending] = useAction(deletePost);

  const handleConfirm = async () => {
    if (await remove(post)) dispatch(postRemoved(post._id));
  };

  return (
    <ConfirmButton
      size="sm"
      variant="ghost"
      color="fg.muted"
      aria-label="Delete question"
      title="Delete this question?"
      question="The question and its answers will be removed for everyone."
      confirmLabel="Delete"
      onConfirm={handleConfirm}
      isPending={isPending}
    >
      <RiDeleteBinLine />
    </ConfirmButton>
  );
};

const ReportButton = ({ post }) => {
  const [report, isPending] = useAction(reportPost);
  return (
    <Button
      size="sm"
      variant="ghost"
      color="fg.muted"
      aria-label="Report question"
      title="Report to the admins"
      onClick={() => report(post)}
      disabled={isPending}
    >
      <RiFlagLine />
    </Button>
  );
};

export const PostCard = ({ post }) => {
  const user = useSelector(selectUser);
  const [isWriting, setIsWriting] = useState(false);
  const isMine = post.postedBy._id === user._id;

  return (
    <Card as="article">
      <Flex justify="space-between" gap="2" mb="3">
        <Byline user={post.postedBy} date={post.createdAt} />
        <HStack gap="0" flexShrink={0} alignSelf="flex-start">
          {!isMine && <ReportButton post={post} />}
          {post.canDelete && <DeleteButton post={post} />}
        </HStack>
      </Flex>

      <RichText html={post.body} />
      {post.photo && (
        <Box mt="3" bg="bg.muted" rounded="lg" overflow="hidden">
          <Image
            src={mediaUrl(post.photo)}
            alt={`Photo added by ${post.postedBy.name}`}
            maxH="md"
            mx="auto"
            objectFit="contain"
            loading="lazy"
          />
        </Box>
      )}
      {post.hashtags.length > 0 && (
        <HStack mt="3" wrap="wrap" gap="2">
          {post.hashtags.map(tag => (
            <ChakraLink key={tag} asChild fontSize="sm" color="brand.fg">
              <Link to={hashtagUrl(post.feed, tag)}>{tag}</Link>
            </ChakraLink>
          ))}
        </HStack>
      )}

      <HStack mt="3" pt="2" borderTopWidth="1px" gap="1">
        <Votes post={post} />
        <Button
          size="sm"
          variant="ghost"
          ml="auto"
          aria-expanded={isWriting}
          onClick={() => setIsWriting(!isWriting)}
        >
          <RiQuestionAnswerLine /> Answer
        </Button>
      </HStack>
      <Answers
        post={post}
        isWriting={isWriting}
        onDone={() => setIsWriting(false)}
      />
    </Card>
  );
};
