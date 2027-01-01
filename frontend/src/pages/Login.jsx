import { Button, Link as ChakraLink, Stack, Text } from '@chakra-ui/react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router';
import { login } from '../api/auth.js';
import { TextField } from '../components/fields.jsx';
import { AccountPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';
import { startSession } from '../store/sessionSlice.js';

export const Login = () => {
  const dispatch = useDispatch();
  const [submit, isPending] = useAction(login);

  const handleSubmit = async event => {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    const session = await submit(details);
    if (session) dispatch(startSession(session));
  };

  return (
    <AccountPage title="Login">
      <form onSubmit={handleSubmit}>
        <Stack gap="4">
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
          />
          <ChakraLink
            asChild
            alignSelf="flex-start"
            fontSize="sm"
            color="brand.fg"
          >
            <Link to="/forgetPassword">Forgot your password?</Link>
          </ChakraLink>
          <Button type="submit" loading={isPending}>
            Login
          </Button>
          <Text color="fg.muted" fontSize="sm">
            New to College Dost?{' '}
            <ChakraLink asChild color="brand.fg">
              <Link to="/signup">Sign up</Link>
            </ChakraLink>
          </Text>
        </Stack>
      </form>
    </AccountPage>
  );
};
