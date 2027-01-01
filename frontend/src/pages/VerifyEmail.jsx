import { Button } from '@chakra-ui/react';
import { useNavigate, useSearchParams } from 'react-router';
import { verifyEmail } from '../api/auth.js';
import { AccountPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';

/** Asks for a click, so mail scanners that open links do not use up the token. */
export const VerifyEmail = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [submit, isPending] = useAction(verifyEmail);

  const handleClick = async () => {
    if (await submit(searchParams.get('token') ?? '')) navigate('/login');
  };

  return (
    <AccountPage
      title="Verify your email"
      description="One click and your College Dost account is ready."
    >
      <Button onClick={handleClick} loading={isPending}>
        Verify my email
      </Button>
    </AccountPage>
  );
};
