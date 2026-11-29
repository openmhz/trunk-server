import { Container, Title, Table, Group, Box } from "@mantine/core";
import { IconUserFilled } from "@tabler/icons-react";
import { useGetAllSystemsQuery, } from '../features/api/apiSlice'
import SystemRow from "./SystemRow";


// ----------------------------------------------------
const AllSystems = () => {
  const { data: users, isSuccess } = useGetAllSystemsQuery();

    return (
      <Container>
        <Title order={1} mb="md">Radio Systems</Title>

        {users &&
          users.map((user) =>
          <Box key={user.email} mb="xl">
            <Group gap="sm" wrap="nowrap" mb="sm">
              <IconUserFilled size={36} aria-hidden />
              <div>
                <Title order={2}>{user.firstName} {user.lastName}</Title>
                <a href={`mailto:${user.email}`}>{user.email}</a>
              </div>
            </Group>
            <Table.ScrollContainer minWidth={700}>
              <Table withTableBorder withColumnBorders highlightOnHover verticalSpacing="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>ShortName</Table.Th>
                    <Table.Th>Name</Table.Th>
                    <Table.Th>Description</Table.Th>
                    <Table.Th>Location</Table.Th>
                    <Table.Th>Last Active</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {user.systems &&
                    user.systems.map((system) =>
                    <SystemRow key={system.shortName} system={system}/>
                  )}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </Box>
        )}
      </Container>
    );

}

export default AllSystems;
