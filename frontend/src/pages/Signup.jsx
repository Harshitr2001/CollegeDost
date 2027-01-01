import {
  Button,
  Fieldset,
  HStack,
  Image,
  Link as ChakraLink,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { getColleges, signup } from '../api/auth.js';
import { SelectField, TextField } from '../components/fields.jsx';
import { AccountPage } from '../components/Page.jsx';
import { useAction } from '../hooks/useAction.js';
import { useRequest } from '../hooks/useRequest.js';

const AVATARS = Array.from(
  { length: 12 },
  (_, index) => `/avatars/${index + 1}.png`
);

const AvatarPicker = ({ value, onChange }) => (
  <Fieldset.Root>
    <Fieldset.Legend fontSize="sm">Avatar</Fieldset.Legend>
    <HStack wrap="wrap" gap="2" mt="2">
      {AVATARS.map((avatar, index) => (
        <label key={avatar}>
          <input
            type="radio"
            name="avatar"
            value={avatar}
            checked={avatar === value}
            onChange={() => onChange(avatar)}
            aria-label={`Avatar ${index + 1}`}
            className="avatar-option"
          />
          <Image
            src={avatar}
            alt=""
            boxSize="11"
            rounded="full"
            cursor="pointer"
            css={{
              '.avatar-option:checked + &': {
                outline: '3px solid {colors.brand.solid}',
                outlineOffset: '2px',
              },
              '.avatar-option:focus-visible + &': {
                outline: '3px solid {colors.ink}',
                outlineOffset: '2px',
              },
            }}
          />
        </label>
      ))}
    </HStack>
  </Fieldset.Root>
);

export const Signup = () => {
  const navigate = useNavigate();
  const colleges = useRequest(getColleges);
  const [avatar, setAvatar] = useState(AVATARS[1]);
  const [submit, isPending] = useAction(signup);

  const handleSubmit = async event => {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget));
    if (await submit(details)) navigate('/login');
  };

  return (
    <AccountPage
      title="Join College Dost"
      description="Use your college email if you have one."
    >
      <form onSubmit={handleSubmit}>
        <Stack gap="4">
          <TextField
            label="Name"
            name="name"
            autoComplete="name"
            maxLength={80}
          />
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
            autoComplete="new-password"
            minLength={8}
            hint="At least 8 characters"
          />
          <SelectField
            label="College"
            name="university"
            placeholder={
              colleges.status === 'loading' ? 'Loading…' : 'Choose your college'
            }
            hint={colleges.error}
            options={colleges.data?.colleges.map(({ name }) => name) ?? []}
          />
          <AvatarPicker value={avatar} onChange={setAvatar} />
          <Button type="submit" loading={isPending}>
            Sign up
          </Button>
          <Text color="fg.muted" fontSize="sm">
            Already have an account?{' '}
            <ChakraLink asChild color="brand.fg">
              <Link to="/login">Login</Link>
            </ChakraLink>
          </Text>
        </Stack>
      </form>
    </AccountPage>
  );
};
