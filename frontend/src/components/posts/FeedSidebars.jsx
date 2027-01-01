import {
  Box,
  Heading,
  HStack,
  Link as ChakraLink,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import { getPosts, getTopHashtags } from '../../api/posts.js';
import { getResources } from '../../api/resources.js';
import { useRequest } from '../../hooks/useRequest.js';
import { hashtagUrl } from '../../utils/hashtags.js';
import { toPreview } from '../../utils/richText.js';
import { Card } from '../Card.jsx';
import { UserLink } from '../People.jsx';
import { GetResource } from '../ResourceCard.jsx';

const RECENT_COUNT = 5;
const RECENT_RESOURCES = { limit: RECENT_COUNT };

const loadRecentPosts = feed => getPosts({ feed });

/** A short list beside the feed. */
const SidebarList = ({ title, request, items, emptyText, renderItem }) => (
  <Card
    as="aside"
    aria-label={title}
    bg="brand.subtle"
    borderColor="brand.muted"
  >
    <Heading as="h2" size="md" mb="3">
      {title}
    </Heading>
    {request.status === 'ready' && items.length > 0 ? (
      <Stack
        gap="3"
        separator={<Box borderTopWidth="1px" borderColor="brand.muted" />}
      >
        {items.map(renderItem)}
      </Stack>
    ) : (
      <Text fontSize="sm" color="fg.muted">
        {
          { loading: 'Loading…', ready: emptyText, failed: request.error }[
            request.status
          ]
        }
      </Text>
    )}
  </Card>
);

export const RecentQuestions = ({ feed }) => {
  const revision = useSelector(state => state.posts.revision);
  const request = useRequest(loadRecentPosts, feed, revision);

  return (
    <SidebarList
      title="Recently asked questions"
      request={request}
      items={request.data?.posts.slice(0, RECENT_COUNT) ?? []}
      emptyText="No questions yet."
      renderItem={post => (
        <Box key={post._id} fontSize="sm">
          <UserLink user={post.postedBy} />
          <Text color="fg.muted" lineClamp="2" overflowWrap="anywhere">
            {toPreview(post.body)}
          </Text>
        </Box>
      )}
    />
  );
};

export const RecentResources = () => {
  const request = useRequest(getResources, RECENT_RESOURCES);

  return (
    <SidebarList
      title="Recently added resources"
      request={request}
      items={request.data?.resources ?? []}
      emptyText="No resources in your college yet."
      renderItem={resource => (
        <Box key={resource._id} fontSize="sm">
          <Text fontWeight="semibold" overflowWrap="anywhere">
            {resource.name}
          </Text>
          <Text color="fg.muted" mb="2">
            Shared by {resource.uploadedBy.name}
          </Text>
          <GetResource resource={resource} size="xs" variant="outline" />
        </Box>
      )}
    />
  );
};

export const TopHashtags = ({ feed, current }) => {
  const revision = useSelector(state => state.posts.revision);
  const { data } = useRequest(getTopHashtags, feed, revision);
  if (!data?.hashtags.length) return null;

  return (
    <HStack as="nav" aria-label="Top hashtags" wrap="wrap" gap="2">
      {data.hashtags.map(({ name, postCount }) => {
        const isCurrent =
          name.toLowerCase() === `#${current ?? ''}`.toLowerCase();
        return (
          <ChakraLink
            key={name}
            asChild
            bg={isCurrent ? 'navy' : 'lime'}
            color={isCurrent ? 'white' : 'ink'}
            rounded="full"
            px="4"
            py="1.5"
            fontSize="sm"
            fontWeight="medium"
          >
            <Link
              to={hashtagUrl(feed, name)}
              aria-current={isCurrent ? 'page' : undefined}
            >
              {name} <Text as="span">({postCount})</Text>
            </Link>
          </ChakraLink>
        );
      })}
    </HStack>
  );
};
