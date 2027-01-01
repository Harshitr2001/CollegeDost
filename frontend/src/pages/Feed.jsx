import {
  Box,
  Container,
  Flex,
  Grid,
  Heading,
  Image,
  Link as ChakraLink,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useSelector } from 'react-redux';
import { Link, useParams } from 'react-router';
import studying from '../assets/studying.png';
import {
  RecentQuestions,
  RecentResources,
  TopHashtags,
} from '../components/posts/FeedSidebars.jsx';
import { PostComposer } from '../components/posts/PostComposer.jsx';
import { PostList } from '../components/posts/PostList.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { selectUser } from '../store/sessionSlice.js';

const Banner = ({ title, description }) => (
  <Box bg="teal" color="ink">
    <Container maxW="7xl">
      <Flex align="center" gap={{ base: '4', md: '10' }} py="4">
        <Image src={studying} alt="" w={{ base: '20', md: '40' }} />
        <Box>
          <Heading as="h1" size={{ base: '2xl', md: '4xl' }}>
            {title}
          </Heading>
          <Text mt="1" fontSize={{ base: 'sm', md: 'md' }}>
            {description}
          </Text>
        </Box>
      </Flex>
    </Container>
  </Box>
);

/** The questions of all students, or of one college, optionally with one hashtag. */
export const Feed = ({ feed }) => {
  const { hashtag } = useParams();
  const user = useSelector(selectUser);
  const isCollege = feed === 'college';
  const audience = isCollege ? user.university : 'students all over India';

  usePageTitle(hashtag ? `#${hashtag}` : isCollege ? 'College' : 'Home');

  return (
    <>
      <Banner
        title="Get your questions answered"
        description={`Questions from ${audience}`}
      />
      <Container maxW="7xl" py="5">
        <TopHashtags feed={feed} current={hashtag} />
        <Grid
          mt="5"
          gap="5"
          alignItems="start"
          templateColumns={{
            base: 'minmax(0, 1fr)',
            lg: '16rem minmax(0, 1fr)',
            xl: '16rem minmax(0, 1fr) 17rem',
          }}
        >
          <Stack
            gap="4"
            gridColumn={{ lg: 2 }}
            gridRow={{ lg: '1 / span 2', xl: 1 }}
          >
            {hashtag ? (
              <Flex justify="space-between" align="baseline" gap="4">
                <Heading as="h2" size="xl" overflowWrap="anywhere">
                  #{hashtag}
                </Heading>
                <ChakraLink asChild color="brand.fg" flexShrink={0}>
                  <Link to={isCollege ? '/college' : '/home'}>
                    All questions
                  </Link>
                </ChakraLink>
              </Flex>
            ) : (
              <PostComposer key={feed} feed={feed} />
            )}
            <PostList
              feed={feed}
              hashtag={hashtag}
              emptyText={
                hashtag
                  ? `Nobody has used #${hashtag} here yet.`
                  : 'Be the first to ask something.'
              }
            />
          </Stack>
          <Box gridColumn={{ lg: 1 }} gridRow={{ lg: 1 }}>
            <RecentQuestions feed={feed} />
          </Box>
          <Box gridColumn={{ lg: 1, xl: 3 }} gridRow={{ lg: 2, xl: 1 }}>
            <RecentResources />
          </Box>
        </Grid>
      </Container>
    </>
  );
};
