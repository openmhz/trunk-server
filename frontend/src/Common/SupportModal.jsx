import { useState, cloneElement } from 'react';
import { Modal, Button, Group, Divider, Text, Stack } from "@mantine/core";
import { IconCoffee, IconBrandPatreon } from "@tabler/icons-react";


function SupportModal(props) {

  const [open, setOpen] = useState(false);

  // The trigger is the element passed in props; clicking it opens the modal.
  const trigger = props.trigger
    ? cloneElement(props.trigger, {
        onClick: (e) => {
          if (props.trigger.props.onClick) props.trigger.props.onClick(e);
          setOpen(true);
        },
      })
    : null;

  return (
    <>
      {trigger}
      <Modal opened={open} onClose={() => setOpen(false)} size="md" centered
        title={<Text component="span" fw={700} fz={20}>Support OpenMHz</Text>}>
        <Group wrap="nowrap" align="flex-start" gap="lg">
          <IconCoffee size={96} stroke={1.5} style={{ flexShrink: 0 }} aria-hidden />
          <Stack gap="sm">
            <Text fz={16}>If OpenMHz brings you joy, think about becoming a supporter! It will cover hosting costs and help keep me focused on development.</Text>

            <Divider label="Donate" labelPosition="center" />

            <div>
              <Button component="a" href="https://patreon.com/OpenMHz" variant="default" leftSection={<IconBrandPatreon size={16} aria-hidden />}>Patreon</Button>
            </div>
          </Stack>
        </Group>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={() => setOpen(false)}>Done</Button>
        </Group>
      </Modal>
    </>
  )

}

export default SupportModal;
