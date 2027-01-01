import { Box, Button, Heading, HStack, Stack, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { RiUpload2Line } from 'react-icons/ri';
import { useSelector } from 'react-redux';
import { addResource, getResources } from '../api/resources.js';
import { Card } from '../components/Card.jsx';
import { FileButton, TextField } from '../components/fields.jsx';
import { Page } from '../components/Page.jsx';
import { ResourceList } from '../components/ResourceList.jsx';
import { useAction } from '../hooks/useAction.js';
import { useRequest } from '../hooks/useRequest.js';
import { selectUser } from '../store/sessionSlice.js';
import { fileSize } from '../utils/format.js';

const FILE_TYPES = '.pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png';

/** Takes a dropped or picked file, or a link when there is no file. */
const SourceField = ({ file, onPick }) => {
  const [isOver, setIsOver] = useState(false);

  const handleDrop = event => {
    event.preventDefault();
    setIsOver(false);
    const [dropped] = event.dataTransfer.files;
    if (dropped) onPick(dropped);
  };

  return (
    <Stack gap="3">
      <Box
        borderWidth="2px"
        borderStyle="dashed"
        borderColor={isOver ? 'brand.solid' : 'border.emphasized'}
        bg={isOver ? 'brand.subtle' : 'bg.subtle'}
        rounded="lg"
        p="5"
        textAlign="center"
        onDragOver={event => {
          event.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={handleDrop}
      >
        {file ? (
          <Text mb="2" overflowWrap="anywhere">
            {file.name} ({fileSize(file.size)})
          </Text>
        ) : (
          <Text mb="2" color="fg.muted" fontSize="sm">
            Drop a file here or choose one. PDF, PowerPoint, Word, JPG or PNG,
            up to 20 MB.
          </Text>
        )}
        <HStack justify="center">
          <FileButton accept={FILE_TYPES} onPick={onPick}>
            <RiUpload2Line /> {file ? 'Change file' : 'Choose a file'}
          </FileButton>
          {file && (
            <Button size="sm" variant="ghost" onClick={() => onPick(null)}>
              Remove
            </Button>
          )}
        </HStack>
      </Box>
      {!file && (
        <TextField
          label="Or paste a link"
          name="url"
          type="url"
          required={false}
          placeholder="https://"
        />
      )}
    </Stack>
  );
};

const AddResource = ({ onAdded }) => {
  const [file, setFile] = useState(null);
  const [submit, isPending] = useAction(addResource);

  const handleSubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const { name, url } = Object.fromEntries(new FormData(form));
    const result = await submit({ name, url, file });
    if (!result) return;
    form.reset();
    setFile(null);
    onAdded(result.resource);
  };

  return (
    <Card as="form" onSubmit={handleSubmit}>
      <Heading as="h2" size="lg" mb="4">
        Add a resource
      </Heading>
      <Stack gap="4">
        <TextField
          label="Name"
          name="name"
          maxLength={150}
          placeholder="Engineering Physics past paper"
        />
        <SourceField file={file} onPick={setFile} />
        <Button type="submit" loading={isPending}>
          Share with my college
        </Button>
      </Stack>
    </Card>
  );
};

export const Resources = () => {
  const user = useSelector(selectUser);
  const request = useRequest(getResources);

  const handleAdded = resource =>
    request.setData(current => ({
      resources: [resource, ...(current?.resources ?? [])],
    }));

  return (
    <Page
      title="Resources"
      description={`Notes, slides and past papers shared in ${user.university}`}
    >
      <Stack gap="8">
        <AddResource onAdded={handleAdded} />
        <Box>
          <Heading as="h2" size="lg" mb="4">
            Uploaded recently
          </Heading>
          <ResourceList
            request={request}
            emptyTitle="No resources yet"
            emptyText="Share the first notes or past paper of your college."
          />
        </Box>
      </Stack>
    </Page>
  );
};
