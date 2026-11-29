import { Modal, Text, Group, Button } from "@mantine/core";

// "Are you sure?" dialog with Cancel and a confirm button (OK by default),
// in place of Semantic UI's <Confirm>.
const ConfirmModal = ({ open, header, content, confirmButton = "OK", confirmColor = "blue", onCancel, onConfirm }) => (
  <Modal opened={!!open} onClose={onCancel} title={header} size="md" centered>
    <Text>{content}</Text>
    <Group justify="flex-end" mt="lg">
      <Button variant="default" onClick={onCancel}>Cancel</Button>
      <Button color={confirmColor} onClick={onConfirm}>{confirmButton}</Button>
    </Group>
  </Modal>
);

export default ConfirmModal;
