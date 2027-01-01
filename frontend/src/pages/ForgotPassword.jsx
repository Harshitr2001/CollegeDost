import { Button, Stack } from '@chakra-ui/react';
import { requestReset } from '../api/auth.js';
import { TextField } from '../components/fields.jsx';
import { AccountPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';

export const ForgotPassword = () => {
  const [submit, isPending] = useAction(requestReset);

  const handleSubmit = event => {
    event.preventDefault();
    submit(new FormData(event.currentTarget).get('email'));
  };

  return (
    <AccountPage
      title="Forgot password"
      description="We will email you a link to choose a new one."
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="4">
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
          />
          <Button type="submit" loading={isPending}>
            Send the link
          </Button>
        </Stack>
      </form>
    </AccountPage>
  );
};
