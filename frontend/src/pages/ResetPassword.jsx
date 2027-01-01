import { Button, Stack } from '@chakra-ui/react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router';
import { resetPassword } from '../api/auth.js';
import { TextField } from '../components/fields.jsx';
import { AccountPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';

export const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [submit, isPending] = useAction(resetPassword);

  const handleSubmit = async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = form.get('password');
    if (password !== form.get('confirmation')) {
      toast.error('The two passwords are not the same');
      return;
    }
    if (await submit({ token, password })) navigate('/login');
  };

  return (
    <AccountPage title="Reset password">
      <form onSubmit={handleSubmit}>
        <Stack gap="4">
          <TextField
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            hint="At least 8 characters"
          />
          <TextField
            label="Confirm password"
            name="confirmation"
            type="password"
            autoComplete="new-password"
          />
          <Button type="submit" loading={isPending}>
            Change password
          </Button>
        </Stack>
      </form>
    </AccountPage>
  );
};
