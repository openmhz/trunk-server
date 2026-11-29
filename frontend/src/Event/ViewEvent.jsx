import React, { useEffect, useLayoutEffect, useState, useRef } from "react";
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import EventPlayer from "./EventPlayer";
import { useSelector, useDispatch } from 'react-redux'
import { useGetEventQuery } from '../features/api/apiSlice'
import queryString from '../query-string';
import { Drawer, Grid, Text, Title, UnstyledButton, Stack } from "@mantine/core";
import { IconMenu2, IconX, IconDownload } from "@tabler/icons-react";
import "../Call/CallPlayer.css";
import "./ViewEvent.css";







// ----------------------------------------------------
function ViewEvent(props) {

  const { id } = useParams();

  const { data: eventData, isSuccess: isEventSuccess } = useGetEventQuery(id);
  const [autoPlay, setAutoPlay] = useState(true);
  const [currentCall, setCurrentCall] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sidebarOpened, setSidebarOpened] = useState(false);
  const [selectCallId, setSelectCallId] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();



  const uri = queryString.parse(useLocation().search);
  const pathname = useLocation().pathname;

  let currentCallId = false;

  if (currentCall) {
    currentCallId = currentCall._id;
  }


  const handlePusherClick = () => {
    if (sidebarOpened) setSidebarOpened(false);
  }

  const handleSidebarToggle = () => setSidebarOpened(!sidebarOpened);


  const setStateFromUri = async () => {

    // is this just for one call?
    if (uri.hasOwnProperty('call-id')) {
      const _id = uri['call-id'];
      setSelectCallId(_id);
    }
  }

  const dateRange = (start, end) => {
    if (start.getYear() != end.getYear()) {
      return { "part1": start.toLocaleDateString('en-us', { weekday: "short", year: "numeric", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), "part2": end.toLocaleDateString('en-us', { weekday: "short", year: "numeric", month: "short", day: "numeric" }) + " " + end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) };
    } else if (start.getMonth() != end.getMonth()) {
      return { "part1": start.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), "part2": end.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) };

    } else if (start.getDay() != end.getDay()) {
      return { "part1": start.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), "part2": end.toLocaleDateString('en-us', { weekday: "short", day: "numeric" }) + " " + end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) };

    } else {
      return { "part1": start.toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" }) + " " + start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), "part2": end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) };

    }
  }
  let dates = { part1: "", part2: "" }
  let expirationDate = ""
  let downloadUrl = false
  if (eventData) {
    downloadUrl = eventData.downloadUrl;
    dates = dateRange(new Date(eventData.startTime), new Date(eventData.endTime))
    expirationDate = new Date(eventData.expireTime).toLocaleDateString('en-us', { weekday: "short", month: "short", day: "numeric" })
  }

  /*
    const dateRange = (start, end) => {
      if (start.getYear() != end.getYear()) {
          return start.toLocaleDateString('en-us', { weekday:"short", year:"numeric", month:"short", day:"numeric"}) + " " + start.toLocaleTimeString() + " - " + end.toLocaleDateString('en-us', { weekday:"short", year:"numeric", month:"short", day:"numeric"}) + " " + end.toLocaleTimeString(); 
      } else if (start.getMonth() != end.getMonth()) {
          return start.toLocaleDateString('en-us', { weekday:"short",  month:"short", day:"numeric"}) + " " + start.toLocaleTimeString() + " - " + end.toLocaleDateString('en-us', { weekday:"short", month:"short", day:"numeric"}) + " " + end.toLocaleTimeString(); 
      
      } else if (start.getDay() != end.getDay()) {
          return start.toLocaleDateString('en-us', { weekday:"short",  month:"short", day:"numeric"}) + " " + start.toLocaleTimeString() + " - " + end.toLocaleDateString('en-us', { weekday:"short", day:"numeric"}) + " " + end.toLocaleTimeString(); 
      
      } else {
          return start.toLocaleDateString('en-us', { weekday:"short",  month:"short", day:"numeric"}) + " " + start.toLocaleTimeString() + " - " + end.toLocaleTimeString(); 
      
      }
    }
    let dates = "";
    if (eventData) {
      dates = dateRange(new Date(eventData.startTime),new Date(eventData.endTime));
     }*/
  return (
    <div >
      <Drawer
        opened={sidebarOpened}
        onClose={() => setSidebarOpened(false)}
        withCloseButton={false}
        size={150}
        padding={0}
        transitionProps={{ duration: 50 }}
        classNames={{ content: "event-drawer" }}
      >
        <Stack gap={0} onClick={handlePusherClick}>
          <UnstyledButton className="event-drawer__item" aria-label="Close menu" onClick={handlePusherClick}>
            <IconX size={14} aria-hidden />
          </UnstyledButton>
          <Link to="/" className="event-drawer__item">Home</Link>
          <Link to="/systems" className="event-drawer__item">Systems</Link>
          <Link to="/events" className="event-drawer__item">Events</Link>
          <Link to="/about" className="event-drawer__item">About</Link>
        </Stack>
      </Drawer>
      <nav className="event-topbar">
        <UnstyledButton className="event-topbar__toggle" aria-label="Menu" onClick={handleSidebarToggle}>
          <IconMenu2 size={18} aria-hidden />
        </UnstyledButton>
        <div className="desktop-only event-topbar__title">
          {eventData && eventData.title}
        </div>
      </nav>
      <Grid columns={16} gutter={0} style={{ paddingTop: '4em' }}>
        <Grid.Col span={{ base: 1, sm: 1, md: 1 }}></Grid.Col>
        <Grid.Col span={{ base: 15, sm: 8, md: 4 }} p="md">

          {eventData &&
            <>
              <p>{eventData.description}</p>
              <Text className="header" fz={14}>Expires {expirationDate}</Text>
            </>
          }

        </Grid.Col>
        <Grid.Col span={{ base: 8, sm: 8, md: 3 }} p="md">
          <Title order={2} className="header" fw={400}>{dates.part1} <br />→ {dates.part2}</Title>
        </Grid.Col>
        <Grid.Col span={{ base: 8, sm: 8, md: 2 }} p="md">

          <Stack gap={0} align="center" style={{ width: "fit-content" }}>
            <Text fz={56} lh={1}>{eventData && eventData.numCalls}</Text>
            <Text fw={700} tt="uppercase" fz="md">Calls</Text>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 1, sm: 1, md: 2 }} p="md">
          {downloadUrl &&
            <a href={downloadUrl} className="desktop-only" style={{ color: "inherit" }}>
              <Stack gap={0} align="center" style={{ width: "fit-content" }}>
                <Text fz={42} lh={1}><IconDownload size={42} aria-hidden /></Text>
                <Text fw={700} tt="uppercase" fz="md">Download Event</Text>
              </Stack>
            </a>
          }
        </Grid.Col>
        <Grid.Col span={{ base: 1, sm: 1, md: 4 }}>
        </Grid.Col>
      </Grid>
      {eventData && <EventPlayer eventData={eventData} selectCallId={selectCallId} />}
    </div>
  );
}


export default ViewEvent;
