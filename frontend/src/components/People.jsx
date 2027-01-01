import { Box, HStack, Image, Link as ChakraLink, Text } from '@chakra-ui/react';
import { Link } from 'react-router';
import { timeAgo } from '../utils/format.js';

const DEFAULT_AVATAR = '/avatars/2.png';

export const Avatar = ({ user, size = '10' }) => (
  <Image
    src={user.avatar || DEFAULT_AVATAR}
    alt=""
    boxSize={size}
    rounded="full"
    flexShrink={0}
  />
);

/** A name that leads to the profile. Deleted accounts have no profile. */
export const UserLink = ({ user, ...props }) =>
  user._id ? (
    <ChakraLink asChild fontWeight="semibold" {...props}>
      <Link to={`/user/${user._id}`}>{user.name}</Link>
    </ChakraLink>
  ) : (
    <Text as="span" color="fg.muted" {...props}>
      {user.name}
    </Text>
  );

/** Who wrote something, and when. */
export const Byline = ({ user, date }) => (
  <HStack gap="3" minW="0">
    <Avatar user={user} />
    <Box minW="0">
      <UserLink user={user} />
      <Text fontSize="xs" color="fg.muted">
        {[user.university, timeAgo(date)].filter(Boolean).join(' · ')}
      </Text>
    </Box>
  </HStack>
);
