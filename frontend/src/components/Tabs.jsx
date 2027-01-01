import { Tabs as ChakraTabs } from '@chakra-ui/react';

/** "tabs" is a list of { value, label, content }. Only the open tab is rendered. */
export const Tabs = ({ tabs, ...props }) => (
  <ChakraTabs.Root
    defaultValue={tabs[0].value}
    lazyMount
    unmountOnExit
    {...props}
  >
    <ChakraTabs.List>
      {tabs.map(({ value, label }) => (
        <ChakraTabs.Trigger key={value} value={value}>
          {label}
        </ChakraTabs.Trigger>
      ))}
    </ChakraTabs.List>
    {tabs.map(({ value, content }) => (
      <ChakraTabs.Content key={value} value={value} pt="5">
        {content}
      </ChakraTabs.Content>
    ))}
  </ChakraTabs.Root>
);
