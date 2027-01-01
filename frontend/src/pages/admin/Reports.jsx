import { Badge, Button, HStack, Image, Input, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { RiShieldCheckLine } from 'react-icons/ri';
import { dismissReport, getReports } from '../../api/admin.js';
import { mediaUrl } from '../../api/client.js';
import { deletePost } from '../../api/posts.js';
import { Card } from '../../components/Card.jsx';
import { ConfirmButton } from '../../components/ConfirmButton.jsx';
import { Loader } from '../../components/Loader.jsx';
import { Byline } from '../../components/People.jsx';
import { RichText } from '../../components/RichText.jsx';
import { LoadError, StateMessage } from '../../components/StateMessage.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useRequest } from '../../hooks/useRequest.js';
import { toPreview } from '../../utils/richText.js';

const ReportCard = ({ report, onHandled }) => {
  const [remove, isRemoving] = useAction(deletePost);
  const [dismiss, isDismissing] = useAction(dismissReport);

  const handleDelete = async () => {
    const post = { feed: report.feed, _id: report.postId };
    if (await remove(post)) onHandled(report._id);
  };
  const handleDismiss = async () => {
    if (await dismiss(report._id)) onHandled(report._id);
  };

  return (
    <Card as="article">
      <HStack justify="space-between" mb="3" align="start">
        <Byline user={report.postedBy} date={report.createdAt} />
        <Badge flexShrink={0}>
          {report.feed === 'college' ? 'College' : 'All India'}
        </Badge>
      </HStack>
      <RichText html={report.body} />
      {report.photo && (
        <Image src={mediaUrl(report.photo)} alt="" maxH="60" mt="3" />
      )}
      <HStack mt="4">
        <ConfirmButton
          size="sm"
          colorPalette="red"
          title="Delete this question?"
          question="The question and its answers will be removed for everyone."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          isPending={isRemoving}
        >
          Delete question
        </ConfirmButton>
        <Button
          size="sm"
          variant="outline"
          onClick={handleDismiss}
          loading={isDismissing}
        >
          Keep it
        </Button>
      </HStack>
    </Card>
  );
};

export const Reports = () => {
  const { status, data, error, setData, retry } = useRequest(getReports);
  const [filter, setFilter] = useState('');

  if (status === 'loading') return <Loader />;
  if (status === 'failed') return <LoadError message={error} onRetry={retry} />;
  if (data.reports.length === 0) {
    return (
      <Card>
        <StateMessage icon={RiShieldCheckLine} title="Nothing to review">
          Reported questions appear here.
        </StateMessage>
      </Card>
    );
  }

  const handleHandled = id =>
    setData(({ reports }) => ({
      reports: reports.filter(report => report._id !== id),
    }));
  const wanted = filter.trim().toLowerCase();
  const visible = data.reports.filter(({ body, postedBy }) =>
    `${postedBy.name} ${toPreview(body)}`.toLowerCase().includes(wanted)
  );

  return (
    <Stack gap="4">
      <Input
        type="search"
        bg="bg.panel"
        maxW="sm"
        placeholder="Filter by words or name"
        aria-label="Filter reported questions"
        value={filter}
        onChange={event => setFilter(event.target.value)}
      />
      {visible.length === 0 && (
        <StateMessage title="No reported question matches" />
      )}
      {visible.map(report => (
        <ReportCard
          key={report._id}
          report={report}
          onHandled={handleHandled}
        />
      ))}
    </Stack>
  );
};
