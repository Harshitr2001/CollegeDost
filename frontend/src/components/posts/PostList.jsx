import { Button, Center, Spinner, Stack } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import { RiChat3Line } from 'react-icons/ri';
import { useDispatch, useSelector } from 'react-redux';
import { loadOlderPosts, loadPosts } from '../../store/postsSlice.js';
import { Card } from '../Card.jsx';
import { LoadError, StateMessage } from '../StateMessage.jsx';
import { PostCard } from './PostCard.jsx';

export const PostList = ({ feed, hashtag, author, emptyText }) => {
  const dispatch = useDispatch();
  const { status, items, nextCursor, error, isLoadingOlder } = useSelector(
    state => state.posts
  );
  const query = useMemo(
    () => ({ feed, hashtag, author }),
    [feed, hashtag, author]
  );

  useEffect(() => {
    dispatch(loadPosts(query));
  }, [dispatch, query]);

  if (status === 'loading') {
    return (
      <Center py="12" role="status" aria-label="Loading questions">
        <Spinner size="lg" color="brand.solid" />
      </Center>
    );
  }
  if (status === 'failed') {
    return (
      <LoadError message={error} onRetry={() => dispatch(loadPosts(query))} />
    );
  }
  if (items.length === 0) {
    return (
      <Card>
        <StateMessage icon={RiChat3Line} title="No questions yet">
          {emptyText}
        </StateMessage>
      </Card>
    );
  }

  return (
    <Stack gap="4">
      {items.map(post => (
        <PostCard key={post._id} post={post} />
      ))}
      {nextCursor && (
        <Button
          variant="outline"
          alignSelf="center"
          loading={isLoadingOlder}
          onClick={() => dispatch(loadOlderPosts(query))}
        >
          Show older questions
        </Button>
      )}
    </Stack>
  );
};
