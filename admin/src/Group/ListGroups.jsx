import { Table, Group, ActionIcon } from "@mantine/core";
import { IconPencil, IconArrowUp, IconArrowDown, IconX } from "@tabler/icons-react";

// The system's groups in their current order, with edit / move / delete.
const ListGroups = (props) => {
  const groups = props.groups;
  if (!groups) {
    return <div />;
  }
  // if a group gets deleted, it will still be listed in the Order array for a little.
  const groupsDisplay = [];
  for (const id of props.order) {
    const group = groups.find(group => group._id === id);
    if (group) {
      groupsDisplay.push(group)
    }
  }
  const icon = { size: 18, stroke: 2.25 };

  return (
    <Table withTableBorder verticalSpacing="sm" mt="md">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Name</Table.Th>
          <Table.Th>Talkgroup Count</Table.Th>
          <Table.Th></Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {groupsDisplay.map((group, i) => (
          <Table.Tr key={"Group-" + group._id}>
            <Table.Td>{group.groupName}</Table.Td>
            <Table.Td>{group.talkgroups.length}</Table.Td>
            <Table.Td>
              <Group gap={2} wrap="nowrap">
                <ActionIcon variant="subtle" color="dark" aria-label="Edit group" onClick={() => props.editGroup(group._id)}>
                  <IconPencil {...icon} />
                </ActionIcon>
                <ActionIcon variant="subtle" color="dark" aria-label="Move up" disabled={i === 0} onClick={() => props.reorderGroup(i, i - 1)}>
                  <IconArrowUp {...icon} />
                </ActionIcon>
                <ActionIcon variant="subtle" color="dark" aria-label="Move down" disabled={i === groupsDisplay.length - 1} onClick={() => props.reorderGroup(i, i + 1)}>
                  <IconArrowDown {...icon} />
                </ActionIcon>
                <ActionIcon variant="subtle" color="dark" aria-label="Delete group" onClick={() => props.deleteGroup(group._id)}>
                  <IconX {...icon} />
                </ActionIcon>
              </Group>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}

export default ListGroups;
