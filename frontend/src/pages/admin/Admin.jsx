import { Page } from '../../components/Page.jsx';
import { Tabs } from '../../components/Tabs.jsx';
import { Colleges } from './Colleges.jsx';
import { Reports } from './Reports.jsx';
import { Users } from './Users.jsx';

const tabs = [
  { value: 'reports', label: 'Reported questions', content: <Reports /> },
  { value: 'users', label: 'Users', content: <Users /> },
  { value: 'colleges', label: 'Colleges', content: <Colleges /> },
];

export const Admin = () => (
  <Page title="Admin">
    <Tabs tabs={tabs} />
  </Page>
);
