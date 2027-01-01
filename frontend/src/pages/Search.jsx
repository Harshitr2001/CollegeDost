import { Box, Flex, Stack, Text } from '@chakra-ui/react';
import { RiUserSearchLine } from 'react-icons/ri';
import { useSearchParams } from 'react-router';
import { getResources } from '../api/resources.js';
import { searchUsers } from '../api/users.js';
import { Card } from '../components/Card.jsx';
import { Loader } from '../components/Loader.jsx';
import { Page } from '../components/Page.jsx';
import { Avatar, UserLink } from '../components/People.jsx';
import { ResourceList } from '../components/ResourceList.jsx';
import { LoadError, StateMessage } from '../components/StateMessage.jsx';
import { Tabs } from '../components/Tabs.jsx';
import { useRequest } from '../hooks/useRequest.js';

const searchResources = search => getResources({ search });

const ResourceResults = ({ query }) => (
  <ResourceList
    request={useRequest(searchResources, query)}
    emptyTitle="No resources found"
    emptyText={`Nothing in your college matches "${query}".`}
  />
);

const PeopleResults = ({ query }) => {
  const { status, data, error, retry } = useRequest(searchUsers, query);

  if (status === 'loading') return <Loader />;
  if (status === 'failed') return <LoadError message={error} onRetry={retry} />;
  if (data.users.length === 0) {
    return (
      <Card>
        <StateMessage icon={RiUserSearchLine} title="No people found">
          Nobody is called &quot;{query}&quot;.
        </StateMessage>
      </Card>
    );
  }
  return (
    <Stack gap="3">
      {data.users.map(user => (
        <Card key={user._id}>
          <Flex gap="4" align="center">
            <Avatar user={user} size="12" />
            <Box>
              <UserLink user={user} fontSize="lg" />
              <Text color="fg.muted" fontSize="sm">
                {user.university}
              </Text>
            </Box>
          </Flex>
        </Card>
      ))}
    </Stack>
  );
};

export const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const type = searchParams.get('type') === 'people' ? 'people' : 'resources';

  return (
    <Page title="Search" description={`Results for "${query}"`}>
      <Tabs
        key={query}
        value={type}
        onValueChange={({ value }) =>
          setSearchParams({ q: query, type: value }, { replace: true })
        }
        tabs={[
          {
            value: 'resources',
            label: 'Resources',
            content: <ResourceResults query={query} />,
          },
          {
            value: 'people',
            label: 'People',
            content: <PeopleResults query={query} />,
          },
        ]}
      />
    </Page>
  );
};
