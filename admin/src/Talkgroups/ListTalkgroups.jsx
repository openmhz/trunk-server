import { Table } from "@mantine/core";

// The system's talkgroups, as imported from its CSV.
const ListTalkgroups = ({ talkgroups }) => {
  if (!talkgroups) {
    return <div />;
  }
  return (
    <Table withTableBorder withColumnBorders verticalSpacing="sm" mt="md">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Decimal</Table.Th>
          <Table.Th>Alpha Tag</Table.Th>
          <Table.Th>Description</Table.Th>
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {talkgroups.map((talkgroup, i) => (
          <Table.Tr key={talkgroup.num + "-" + i}>
            <Table.Td>{talkgroup.num}</Table.Td>
            <Table.Td>{talkgroup.alpha}</Table.Td>
            <Table.Td>{talkgroup.description}</Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
};

export default ListTalkgroups;
