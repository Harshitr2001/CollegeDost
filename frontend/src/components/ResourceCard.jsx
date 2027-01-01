import { Box, Button, Flex, HStack, Text } from '@chakra-ui/react';
import {
  RiDeleteBinLine,
  RiDownloadLine,
  RiExternalLinkLine,
  RiFileTextLine,
  RiLink,
} from 'react-icons/ri';
import { deleteResource, downloadResource } from '../api/resources.js';
import { useAction } from '../hooks/useAction.js';
import { fileSize, timeAgo } from '../utils/format.js';
import { Card } from './Card.jsx';
import { ConfirmButton } from './ConfirmButton.jsx';
import { UserLink } from './People.jsx';

/** Opens a link in a new tab, or saves an uploaded file. */
export const GetResource = ({ resource, ...button }) => {
  const [download, isPending] = useAction(downloadResource);

  if (resource.file) {
    return (
      <Button
        size="sm"
        {...button}
        loading={isPending}
        onClick={() => download(resource._id)}
      >
        <RiDownloadLine /> Get resource
      </Button>
    );
  }
  if (!resource.url) return null;
  return (
    <Button size="sm" {...button} asChild>
      <a href={resource.url} target="_blank" rel="noopener noreferrer">
        <RiExternalLinkLine /> Get resource
      </a>
    </Button>
  );
};

export const ResourceCard = ({ resource, onDeleted }) => {
  const [remove, isPending] = useAction(deleteResource);
  const { file } = resource;
  const details = file
    ? `${file.name} · ${fileSize(file.size)}`
    : 'Link to another site';

  const handleConfirm = async () => {
    if (await remove(resource._id)) onDeleted(resource._id);
  };

  return (
    <Card as="article">
      <Flex
        direction={{ base: 'column', sm: 'row' }}
        align={{ sm: 'center' }}
        gap="4"
      >
        <HStack gap="4" flex="1" minW="0" align="start">
          <Box
            color="brand.fg"
            bg="brand.subtle"
            rounded="lg"
            p="2.5"
            fontSize="xl"
          >
            {file ? <RiFileTextLine aria-hidden /> : <RiLink aria-hidden />}
          </Box>
          <Box minW="0">
            <Text fontWeight="semibold" overflowWrap="anywhere">
              {resource.name}
            </Text>
            <Text fontSize="sm" color="fg.muted" overflowWrap="anywhere">
              {details}
            </Text>
            <Text fontSize="sm" color="fg.muted">
              Shared by <UserLink user={resource.uploadedBy} />,{' '}
              {timeAgo(resource.createdAt)}
            </Text>
          </Box>
        </HStack>
        <HStack>
          <GetResource resource={resource} />
          {resource.canDelete && (
            <ConfirmButton
              size="sm"
              variant="ghost"
              color="fg.muted"
              aria-label={`Delete ${resource.name}`}
              title="Delete this resource?"
              question={`"${resource.name}" will be removed for everyone in the college.`}
              confirmLabel="Delete"
              onConfirm={handleConfirm}
              isPending={isPending}
            >
              <RiDeleteBinLine />
            </ConfirmButton>
          )}
        </HStack>
      </Flex>
    </Card>
  );
};
