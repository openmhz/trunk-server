import { Component, useRef, useState } from "react";
import { Link, useNavigate } from 'react-router-dom'
import ContactModal from "./ContactModal";
import { useSelector, useDispatch } from 'react-redux'
import { Container, Divider, Title, Group, Paper, Stack, Box, Text } from "@mantine/core";
import { IconRss } from "@tabler/icons-react";
import NavBar from "../Common/NavBar"
import { selectAllSystems, selectActiveSystems, } from "../features/systems/systemsSlice";
import { useGetSystemsQuery, } from '../features/api/apiSlice'
import StateLinkList from "./StateLinkList";
import SystemsByState from "./SystemsByState";
import InternationList from "./InternationList";
import TrendingList from "./TrendingList";
// ----------------------------------------------------

const ListSystems = (props) => {
  const [contactVisible, setContactVisible] = useState(false);
  const [contactSystem, setContactSystem] = useState(false);
  const { data: systems, isSuccess } = useGetSystemsQuery();
  //const systems = useSelector(selectActiveSystems)
  const contextRef = useRef();

  // Sorts the systems by State and also creates an International Arry
  let states = {};
  let other = []
  if (isSuccess && systems.systems)
  for (var i = 0; i < systems.systems.length; i++) {
    const system = systems.systems[i];
    if (system.hasOwnProperty("state")) {
      if (!states.hasOwnProperty(system.state)) {
        states[system.state] = [];
      }
      states[system.state].push(system);
    } else {
      other.push(system);
    }
  }

  let popularSystems = [];
  if (isSuccess && systems.systems) {
    popularSystems = [...systems.systems].sort((a, b) => b.clientCount - a.clientCount).slice(0, 4);
  }
  const handleContactClick = (system) => {
    setContactSystem(system);
    setContactVisible(true);
  };
  
  const stateList = <StateLinkList states={states} />;
  const systemsByState = <SystemsByState states={states} onContactClick={handleContactClick} />;
  const international = <InternationList other={other} onContactClick={handleContactClick} />;
  const trending = <TrendingList popularSystems={popularSystems} onContactClick={handleContactClick} />;

  return (
    <div ref={contextRef}>
      <NavBar />
      <ContactModal system={contactSystem} open={contactVisible} onClose={()=> setContactVisible(false)}/>
      <Container>
        <Divider labelPosition="center" pt="5em" pb="2em" className="about-divider"
          label={<Title order={1} className="header" fw={400}>Radio Systems<IconRss size={28} style={{ marginLeft: 4 }} aria-hidden /></Title>} />
        <div className="systems-layout">
          <div className="systems-main">
            <Group gap="sm" mb="md">
              {stateList}
              <Text className="header state-link" fw={700}><a href="#international">International</a></Text>
            </Group>
            {trending}
            {systemsByState}
            {international}
          </div>
          <Box visibleFrom="md" className="systems-side">
            <Paper withBorder shadow="xs" p="sm" className="systems-side__box">
              <Stack gap={6}>
                {stateList}
              </Stack>
            </Paper>
          </Box>
        </div>
      </Container>
    </div>
  );
}


export default ListSystems;
