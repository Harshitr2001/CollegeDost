import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  HStack,
  Text,
} from '@chakra-ui/react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { getProfile, setRelation } from '../api/users.js';
import { Card } from '../components/Card.jsx';
import { Loader } from '../components/Loader.jsx';
import { Avatar } from '../components/People.jsx';
import { PostList } from '../components/posts/PostList.jsx';
import { LoadError } from '../components/StateMessage.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { useAction } from '../hooks/useAction.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { useRequest } from '../hooks/useRequest.js';
import { selectUser } from '../store/sessionSlice.js';
import { plural } from '../utils/format.js';

const RelationButtons = ({ profile, onChange }) => {
  const [submit, isPending] = useAction(setRelation);
  const { _id: id, isFollowing, isBlocked } = profile;

  const toggle = async (relation, isOn) => {
    const result = await submit({ id, relation, isOn });
    if (result) onChange(result);
  };

  return (
    <HStack>
      <Button
        size="sm"
        variant={isFollowing ? 'outline' : 'solid'}
        disabled={isPending}
        onClick={() => toggle('follow', !isFollowing)}
      >
        {isFollowing ? 'Unfollow' : 'Follow'}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={isPending}
        title="Hides their questions and answers from you"
        onClick={() => toggle('block', !isBlocked)}
      >
        {isBlocked ? 'Unblock' : 'Block'}
      </Button>
    </HStack>
  );
};

const ProfileView = ({ id }) => {
  const me = useSelector(selectUser);
  const { status, data, error, setData, retry } = useRequest(getProfile, id);
  const profile = data?.user;
  const isMe = id === me._id;

  usePageTitle(profile?.name ?? 'Profile');

  if (status === 'loading') return <Loader />;
  if (status === 'failed') return <LoadError message={error} onRetry={retry} />;

  const emptyText = `${isMe ? 'You have' : `${profile.name} has`} not asked anything here.`;
  const tabs = [
    {
      value: 'all',
      label: 'All India',
      content: <PostList feed="all" author={id} emptyText={emptyText} />,
    },
    // Questions in a college feed are for that college only.
    profile.university === me.university && {
      value: 'college',
      label: 'College',
      content: <PostList feed="college" author={id} emptyText={emptyText} />,
    },
  ].filter(Boolean);

  return (
    <Container maxW="4xl" py={{ base: '6', md: '10' }}>
      <Card mb="6">
        <Flex
          gap="5"
          align="center"
          direction={{ base: 'column', sm: 'row' }}
          textAlign={{ base: 'center', sm: 'start' }}
        >
          <Avatar user={profile} size="24" />
          <Box flex="1">
            <Heading as="h1" size="2xl">
              {profile.name}
            </Heading>
            {isMe && <Text color="fg.muted">{me.email}</Text>}
            <Text color="fg.muted">{profile.university}</Text>
            <Text mt="2" fontSize="sm">
              {plural(profile.postCount, 'question')} ·{' '}
              {plural(profile.followerCount, 'follower')} ·{' '}
              {profile.followingCount} following
            </Text>
          </Box>
          {!isMe && (
            <RelationButtons
              profile={profile}
              onChange={result => setData(() => result)}
            />
          )}
        </Flex>
      </Card>
      <Heading as="h2" size="lg" mb="2">
        Questions posted
      </Heading>
      <Tabs tabs={tabs} />
    </Container>
  );
};

export const MyProfile = () => {
  const user = useSelector(selectUser);
  return <ProfileView id={user._id} />;
};

export const UserProfile = () => {
  const { id } = useParams();
  return <ProfileView key={id} id={id} />;
};
