import { Stack } from '@chakra-ui/react';
import { RiFolderOpenLine } from 'react-icons/ri';
import { Card } from './Card.jsx';
import { Loader } from './Loader.jsx';
import { ResourceCard } from './ResourceCard.jsx';
import { LoadError, StateMessage } from './StateMessage.jsx';

/** Shows the result of useRequest(getResources). */
export const ResourceList = ({ request, emptyTitle, emptyText }) => {
  const { status, data, error, setData, retry } = request;

  if (status === 'loading') return <Loader />;
  if (status === 'failed') return <LoadError message={error} onRetry={retry} />;
  if (data.resources.length === 0) {
    return (
      <Card>
        <StateMessage icon={RiFolderOpenLine} title={emptyTitle}>
          {emptyText}
        </StateMessage>
      </Card>
    );
  }

  const handleDeleted = id =>
    setData(({ resources }) => ({
      resources: resources.filter(resource => resource._id !== id),
    }));

  return (
    <Stack gap="3">
      {data.resources.map(resource => (
        <ResourceCard
          key={resource._id}
          resource={resource}
          onDeleted={handleDeleted}
        />
      ))}
    </Stack>
  );
};
