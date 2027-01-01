import { Box, Container, Heading, Image, Text } from '@chakra-ui/react';
import studying from '../assets/studying.png';
import { usePageTitle } from '../hooks/usePageTitle.js';

export const Page = ({ title, description, children }) => {
  usePageTitle(title);
  return (
    <Container maxW="5xl" py={{ base: '6', md: '10' }}>
      <Heading as="h1" size={{ base: '2xl', md: '3xl' }}>
        {title}
      </Heading>
      {description && (
        <Text mt="1" color="fg.muted">
          {description}
        </Text>
      )}
      <Box mt="6">{children}</Box>
    </Container>
  );
};

/** Signup, login and the pages opened from emails: a form next to the illustration. */
export const AccountPage = ({ title, description, children }) => {
  usePageTitle(title);
  return (
    <Container
      maxW="5xl"
      py={{ base: '6', md: '12' }}
      display="grid"
      gridTemplateColumns={{ md: '1fr 1fr' }}
      gap={{ base: '6', md: '12' }}
      alignItems="center"
    >
      <Box
        bg="teal"
        rounded="2xl"
        p={{ base: '5', md: '8' }}
        color="ink"
        alignSelf={{ md: 'stretch' }}
        display="flex"
        flexDirection={{ base: 'row', md: 'column' }}
        alignItems="center"
        justifyContent="center"
        gap="4"
      >
        <Image
          src={studying}
          alt=""
          w={{ base: '24', md: 'full' }}
          maxW="sm"
          flexShrink={{ base: 0, md: 1 }}
        />
        <Box textAlign={{ md: 'center' }}>
          <Text fontSize={{ base: 'lg', md: '2xl' }} fontWeight="semibold">
            Get your questions answered
          </Text>
          <Text fontSize="sm" mt="1">
            Ask students of your college or all over India, and share notes and
            past papers.
          </Text>
        </Box>
      </Box>
      <Box
        bg="bg.panel"
        rounded="2xl"
        borderWidth="1px"
        p={{ base: '5', md: '8' }}
      >
        <Heading as="h1" size="2xl">
          {title}
        </Heading>
        {description && (
          <Text mt="1" color="fg.muted">
            {description}
          </Text>
        )}
        <Box mt="6">{children}</Box>
      </Box>
    </Container>
  );
};
