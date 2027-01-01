import {
  Box,
  Container,
  Flex,
  Heading,
  Image,
  Link as ChakraLink,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import logo from '../assets/footer-logo.png';
import { selectUser } from '../store/sessionSlice.js';

const VIDEO_URL = 'https://www.youtube.com/watch?v=j77cHQUXqrM&t=47s';

const getLinks = user =>
  user
    ? [
        ['/home', 'Home'],
        ['/college', 'College'],
        ['/resources', 'Resources'],
        ['/profile', 'Profile'],
      ]
    : [
        ['/login', 'Login'],
        ['/signup', 'Sign up'],
      ];

export const Footer = () => {
  const user = useSelector(selectUser);

  return (
    <Box as="footer" bg="ink" color="white" mt="auto">
      <Container maxW="7xl" py="8">
        <Flex
          gap={{ base: '6', md: '16' }}
          direction={{ base: 'column', md: 'row' }}
          align={{ md: 'flex-start' }}
        >
          <Image src={logo} alt="College Dost" boxSize="28" />
          <Stack gap="1" as="nav" aria-label="Footer">
            <Heading as="h2" size="md">
              Explore
            </Heading>
            {getLinks(user).map(([to, label]) => (
              <ChakraLink key={to} asChild color="whiteAlpha.900" fontSize="sm">
                <Link to={to}>{label}</Link>
              </ChakraLink>
            ))}
          </Stack>
          <Stack gap="1" maxW="sm">
            <Heading as="h2" size="md">
              About
            </Heading>
            <Text fontSize="sm">
              College Dost helps freshers find answers, notes and past papers
              from students who have been there.
            </Text>
            <ChakraLink
              href={VIDEO_URL}
              target="_blank"
              rel="noreferrer"
              color="lime"
              fontSize="sm"
            >
              Watch the demo video
            </ChakraLink>
          </Stack>
        </Flex>
      </Container>
    </Box>
  );
};
