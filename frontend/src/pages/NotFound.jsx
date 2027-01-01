import { Button } from '@chakra-ui/react';
import { Link } from 'react-router';
import { StateMessage } from '../components/StateMessage.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export const NotFound = () => {
  usePageTitle('Page not found');
  return (
    <StateMessage
      title="Page not found"
      action={
        <Button asChild>
          <Link to="/">Go to the home page</Link>
        </Button>
      }
    >
      The address may be wrong, or the page may have moved.
    </StateMessage>
  );
};
