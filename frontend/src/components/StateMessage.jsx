import { Box, Button, Heading, Text, VStack } from '@chakra-ui/react';

/** Fills the place of content that is empty or failed. */
export const StateMessage = ({ icon: Icon, title, children, action }) => (
  <VStack gap="3" py="10" px="4" textAlign="center">
    {Icon && (
      <Box color="brand.emphasized" fontSize="5xl">
        <Icon aria-hidden />
      </Box>
    )}
    <Heading as="h2" size="lg">
      {title}
    </Heading>
    {children && (
      <Text color="fg.muted" maxW="md">
        {children}
      </Text>
    )}
    {action}
  </VStack>
);

export const LoadError = ({ message, onRetry }) => (
  <StateMessage
    title="This could not be loaded"
    action={
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    }
  >
    {message}
  </StateMessage>
);
