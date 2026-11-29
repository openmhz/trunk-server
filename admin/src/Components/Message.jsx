import React from "react";
import { Modal, Text, Group, Button } from "@mantine/core";
import { IconCheck, IconInfoCircle } from "@tabler/icons-react";

// A dialog that reports something (e.g. a failed delete) and waits for "Got it".
const Message = (props) => {

  return (
    <Modal
      opened={!!props.open}
      onClose={props.onClose}
      size="md"
      title={<Group gap="xs"><IconInfoCircle size={20} aria-hidden />{props.title}</Group>}
    >
      <Text>{props.message}</Text>
      <Group justify="flex-end" mt="lg">
        <Button color="green" leftSection={<IconCheck size={16} />} onClick={props.onClose}>
          Got it
        </Button>
      </Group>
    </Modal>
  );
};

export default Message;
