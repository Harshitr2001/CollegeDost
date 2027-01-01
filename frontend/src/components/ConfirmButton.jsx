import { Button, Text } from '@chakra-ui/react';
import { useState } from 'react';
import { Modal } from './Modal.jsx';

/** A button that asks before it does something that cannot be undone. */
export const ConfirmButton = ({
  title,
  question,
  confirmLabel,
  onConfirm,
  isPending,
  children,
  ...button
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  const confirm = async () => {
    await onConfirm();
    close();
  };

  return (
    <>
      <Button {...button} onClick={() => setIsOpen(true)}>
        {children}
      </Button>
      <Modal
        isOpen={isOpen}
        onClose={close}
        title={title}
        role="alertdialog"
        footer={
          <>
            <Button variant="outline" onClick={close}>
              Keep it
            </Button>
            <Button colorPalette="red" onClick={confirm} loading={isPending}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        <Text color="fg.muted">{question}</Text>
      </Modal>
    </>
  );
};
