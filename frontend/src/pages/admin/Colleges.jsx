import { Box, Button, Stack, Text } from '@chakra-ui/react';
import { addCollege, getColleges } from '../../api/auth.js';
import { Card } from '../../components/Card.jsx';
import { TextField } from '../../components/fields.jsx';
import { Loader } from '../../components/Loader.jsx';
import { LoadError } from '../../components/StateMessage.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useRequest } from '../../hooks/useRequest.js';

const AddCollege = ({ onAdded }) => {
  const [submit, isPending] = useAction(addCollege);

  const handleSubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await submit(Object.fromEntries(new FormData(form)));
    if (!result) return;
    form.reset();
    onAdded(result.college);
  };

  return (
    <Card as="form" onSubmit={handleSubmit}>
      <Stack gap="4">
        <TextField label="College name" name="name" maxLength={150} />
        <TextField label="Address" name="address" maxLength={250} />
        <Button type="submit" alignSelf="flex-start" loading={isPending}>
          Add college
        </Button>
      </Stack>
    </Card>
  );
};

export const Colleges = () => {
  const { status, data, error, setData, retry } = useRequest(getColleges);

  if (status === 'loading') return <Loader />;
  if (status === 'failed') return <LoadError message={error} onRetry={retry} />;

  const handleAdded = college =>
    setData(({ colleges }) => ({
      colleges: [...colleges, college].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    }));

  return (
    <Stack gap="4">
      <AddCollege onAdded={handleAdded} />
      <Card>
        <Stack gap="3">
          {data.colleges.map(college => (
            <Box key={college._id}>
              <Text fontWeight="semibold">{college.name}</Text>
              <Text fontSize="sm" color="fg.muted">
                {college.address}
              </Text>
            </Box>
          ))}
        </Stack>
      </Card>
    </Stack>
  );
};
