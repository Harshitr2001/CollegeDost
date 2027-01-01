import { Box } from '@chakra-ui/react';

export const Card = props => (
  <Box
    bg="bg.panel"
    borderWidth="1px"
    rounded="xl"
    p={{ base: '4', md: '5' }}
    {...props}
  />
);
