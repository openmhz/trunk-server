import SystemCard from "./SystemCard";
import { Container, Divider, Title, SimpleGrid, Button } from "@mantine/core";
import { IconPlus } from "@tabler/icons-react";
import { useGetSystemsQuery, } from '../features/api/apiSlice'
import { useNavigate } from 'react-router-dom';


// ----------------------------------------------------
const ListSystems = () => {
  const { data, isSuccess } = useGetSystemsQuery();
  const navigate = useNavigate();
  let systems = false;
  if (isSuccess) {
    systems = data.systems;
  }

    return (
      <Container>
        <Title order={1} mb="md">Radio Systems</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={(e) => navigate("/create-system")}>Add System</Button>
        <Divider my="md" />
        <SimpleGrid cols={{ base: 1, xs: 2, sm: 3, md: 4 }} spacing="md">
          {systems &&
            systems.map((system) =>
            <SystemCard system={system} key={system.shortName} onClick={(e) => navigate("/system/" + system.shortName)}/>
          )}
        </SimpleGrid>
      </Container>
    );

}

export default ListSystems;
