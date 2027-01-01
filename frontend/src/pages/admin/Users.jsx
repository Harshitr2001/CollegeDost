import {
  Badge,
  Box,
  Button,
  Flex,
  HStack,
  Input,
  Stack,
  Text,
} from '@chakra-ui/react';
import { useState } from 'react';
import { deleteAccount, findAccounts } from '../../api/admin.js';
import { Card } from '../../components/Card.jsx';
import { ConfirmButton } from '../../components/ConfirmButton.jsx';
import { Loader } from '../../components/Loader.jsx';
import { Avatar, UserLink } from '../../components/People.jsx';
import { LoadError, StateMessage } from '../../components/StateMessage.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useRequest } from '../../hooks/useRequest.js';

const UserRow = ({ user, onDeleted }) => {
  const [remove, isPending] = useAction(deleteAccount);

  const handleConfirm = async () => {
    if (await remove(user._id)) onDeleted(user._id);
  };

  return (
    <Card py="3">
      <Flex gap="3" align="center">
        <Avatar user={user} />
        <Box flex="1" minW="0">
          <HStack>
            <UserLink user={user} />
            {user.isAdmin && <Badge>Admin</Badge>}
          </HStack>
          <Text fontSize="sm" color="fg.muted" overflowWrap="anywhere">
            {user.email} · {user.university}
          </Text>
        </Box>
        {!user.isAdmin && (
          <ConfirmButton
            size="sm"
            variant="outline"
            colorPalette="red"
            title={`Delete ${user.name}?`}
            question="Their account, questions, answers and resources will be removed. This cannot be undone."
            confirmLabel="Delete"
            onConfirm={handleConfirm}
            isPending={isPending}
          >
            Delete
          </ConfirmButton>
        )}
      </Flex>
    </Card>
  );
};

export const Users = () => {
  const [search, setSearch] = useState('');
  const { status, data, error, setData, retry } = useRequest(
    findAccounts,
    search
  );

  const handleSubmit = event => {
    event.preventDefault();
    setSearch(new FormData(event.currentTarget).get('search').trim());
  };
  const handleDeleted = id =>
    setData(({ users }) => ({ users: users.filter(user => user._id !== id) }));

  return (
    <Stack gap="4">
      <Box as="form" role="search" onSubmit={handleSubmit}>
        <HStack maxW="md">
          <Input
            name="search"
            type="search"
            bg="bg.panel"
            placeholder="Name or email"
            aria-label="Search users by name or email"
          />
          <Button type="submit">Search</Button>
        </HStack>
      </Box>
      {status === 'loading' && <Loader />}
      {status === 'failed' && <LoadError message={error} onRetry={retry} />}
      {status === 'ready' && data.users.length === 0 && (
        <StateMessage title="No users found" />
      )}
      {status === 'ready' &&
        data.users.map(user => (
          <UserRow key={user._id} user={user} onDeleted={handleDeleted} />
        ))}
    </Stack>
  );
};
