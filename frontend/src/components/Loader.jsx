import { Center, Spinner } from '@chakra-ui/react';

export const Loader = () => (
  <Center minH="60vh" role="status" aria-label="Loading">
    <Spinner size="xl" color="brand.solid" />
  </Center>
);
