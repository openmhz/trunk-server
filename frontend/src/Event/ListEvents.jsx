import React, { Component } from "react";
import { Link, useNavigate } from 'react-router-dom'

import { Container, Title, Divider, Table, Stack } from "@mantine/core";
import { IconRss } from "@tabler/icons-react";
import NavBar from "../Common/NavBar"
import { useGetEventsQuery } from "../features/api/apiSlice";

// ----------------------------------------------------

const ListEvents = (props) => {

  const dateRange = (start, end) => {
    if (start.getYear() != end.getYear()) {
      return start.toLocaleDateString('en-us', { weekday: "short", year: "numeric", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString() + " - " + end.toLocaleDateString('en-us', { weekday: "short", year: "numeric", month: "short", day: "numeric" }) + " " + end.toLocaleTimeString();
    } else if (start.getMonth() != end.getMonth()) {
      return start.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString() + " - " + end.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + end.toLocaleTimeString();

    } else if (start.getDay() != end.getDay()) {
      return start.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString() + " - " + end.toLocaleDateString('en-us', { weekday: "short", day: "numeric" }) + " " + end.toLocaleTimeString();

    } else {
      return start.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString() + " - " + end.toLocaleTimeString();

    }


  }

  const { data: events, isSuccess } = useGetEventsQuery();
  const navigate = useNavigate();
  //<Table.Cell>{event.shortNames.map( shortName => <Link to={"/system/"+shortName}>{shortName}</Link>  )}</Table.Cell>}
  return (
    <div>
      <NavBar />
      <Container >
        <Divider
          labelPosition="center"
          style={{ paddingTop: "5em", paddingBottom: "2em" }}
          label={<Title order={1} style={{ display: "flex", alignItems: "center", gap: 8 }}>Events<IconRss size={32} stroke={3} aria-hidden /></Title>}
        />
        <Table verticalSpacing={11} horizontalSpacing={11}>
          <Table.Tbody>

            {isSuccess && events.map((event) =>
              <Table.Tr key={event._id}>
                <Table.Td><Link to={"/events/" + event._id}><Title order={3}>{event.title}</Title></Link></Table.Td>
                <Table.Td><Stack gap={0}>{event.shortNames.map( shortName => <div key={shortName}><Link to={"/system/"+shortName}>{shortName}</Link></div>  )}</Stack></Table.Td>
                <Table.Td>{event.description}</Table.Td>
                <Table.Td>{event.numCalls} Calls</Table.Td>
                <Table.Td>{dateRange(new Date(event.startTime), new Date(event.endTime))}</Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Container>
    </div>
  );
}


export default ListEvents;
