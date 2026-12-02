import React, { useEffect, useLayoutEffect, useState, useRef, useMemo } from "react";
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import FilterModal from "./components/FilterModal";
import GroupModal from "./components/GroupModal";
import CalendarModal from "./components/CalendarModal";
import CallPlayer from "./CallPlayer";
import Activity from "./Activity";
import { useSelector, useDispatch, useStore } from 'react-redux'
import { setFilter, setDateFilter, setAllFilter } from "../features/callPlayer/callPlayerSlice";
import { getCalls, addCall, getOlderCalls, getNewerCalls, clearCallsError } from "../features/calls/callsSlice";
import { useGetGroupsQuery, useGetSystemsQuery, } from '../features/api/apiSlice'
import { Alert, Badge, Button, Center, Drawer, Loader, Text, UnstyledButton } from "@mantine/core";
import { IconMenu2, IconFilterFilled, IconChartLine, IconCalendar, IconMicrophone, IconX } from "@tabler/icons-react";
import "./CallPlayer.css";
import queryString from '../query-string';
import { getSocket, connectSocket } from '../socket';

// ----------------------------------------------------
function Calls(props) {

  const { shortName } = useParams();
  const { data: allSystems, isSuccess } = useGetSystemsQuery();
  const { data: groupsData, isSuccess: isGroupsSuccess } = useGetGroupsQuery(shortName);
  const { loading: callsLoading, data: callsData, error: callsError, failedLoads } = useSelector((state) => state.calls);
  const socket = getSocket();
  const store = useStore();

  const [autoPlay, setAutoPlay] = useState(true);
  const [urlOptions, setUrlOptions] = useState(false);
  const [sidebarOpened, setSidebarOpened] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const [groupVisible, setGroupVisible] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [activityVisible, setActivityVisible] = useState(false);
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [selectCallId, setSelectCallId] = useState(false);
  const [initialCallId, setInitialCallId] = useState(false);
  const [live, setLive] = useState(true);
  const [initShortName, setInitShortName] = useState(null); // which system the filter state was last initialised for
  const [errorDismissed, setErrorDismissed] = useState(false);
  const [groupGone, setGroupGone] = useState(false); // the group in the link no longer exists

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const positionRef = useRef(); // lets us get the Y Scroll offset for the Call List
  const pageYOffset = useRef(); // Store the current Scroll Offset in a way that guarantees the latest value is available when Call Data is updated
  // the socket handler is registered once, so it reads the latest values through refs
  const liveRef = useRef(true);
  const starredRef = useRef(false);
  const initialCallIdRef = useRef(false);
  const uri = queryString.parse(useLocation().search);
  const filterType = useSelector((state) => state.callPlayer.filterType);
  const filterGroupId = useSelector((state) => state.callPlayer.filterGroupId);
  const filterTalkgroups = useSelector((state) => state.callPlayer.filterTalkgroups);
  const filterStarred = useSelector((state) => state.callPlayer.filterStarred);
  const filterDate = useSelector((state) => state.callPlayer.filterDate);
  const storeShortName = useSelector((state) => state.callPlayer.shortName);
  // primitive form of the talkgroup list, so effects don't re-run for an equal list
  const talkgroupKey = filterTalkgroups.join(',');
  // Don't fetch or start the socket until the filter state belongs to this system
  // (otherwise the first pass would use the previous system's filters).
  const ready = (initShortName === shortName) && (storeShortName === shortName);
  liveRef.current = live;
  starredRef.current = filterStarred;
  initialCallIdRef.current = initialCallId;
  //const live = useSelector((state) => state.callPlayer.live);

  const pathname = useLocation().pathname;

  let system = useMemo(() => {
    if (allSystems) {
      return allSystems.systems.find((system) => system.shortName === shortName)
    } else {
      return false;
    }
  }, [allSystems, shortName])

  const handlePusherClick = () => {
    if (sidebarOpened) setSidebarOpened(false);
  }

  const handleSidebarToggle = () => setSidebarOpened(!sidebarOpened);
  const handleFilterToggle = () => setFilterVisible(!filterVisible);
  const handleCalendarToggle = () => setCalendarVisible(!calendarVisible);
  const handleActivityToggle = () => setActivityVisible(!activityVisible);
  const handleActivityNavigate = (tgNum, timestamp) =>{

    let filter = {
      filterDate: timestamp,
      filterType: 2,  // this is "all"
      filterTalkgroups: [tgNum],
      filterGroupId: false,
      filterStarred: false,
      shortName: shortName
    };

    dispatch(setFilter(filter));
    setLive(false);
    setActivityVisible(false)
  }

  const getFilterDescription = () => {
    let filter = { type: 'all', code: "", filterStarred: false };

    switch (filterType) {
      case 1:
        filter.type = "group";
        filter.code = filterGroupId
        break;
      case 2:
        filter.type = "talkgroup";
        filter.code = filterTalkgroups
        break;
      default:
      case 0:
        filter.type = "all";
        filter.code = ""
    }
    filter.filterStarred = filterStarred
    return filter;
  }


  const startSocket = () => {
    const filter = getFilterDescription();
    console.log("Starting Socket - Filter Code: " + filter.code + " Filter Type: " + filter.type);
    socket.emit("start", {
      filterCode: filter.code,
      filterType: filter.type,
      filterName: "OpenMHz",
      filterStarred: filter.filterStarred,
      shortName: shortName
    });
  }

  const stopSocket = () => {
    // emitting while disconnected would buffer the event and replay it after a reconnect
    if (socket.connected) {
      console.log("Stopping Socket")
      socket.emit("stop");
    }
  }

  const updateUri = () => {
    let search = "?"
    switch (filterType) {

      case 1:
        search = search + `filter-type=group&filter-code=${filterGroupId}`;
        break;
      case 2:
        search = search + `filter-type=talkgroup&filter-code=${filterTalkgroups}`;
        break;
      default:
      case 0:
        break;

    }

    if (initialCallId) {
      if (search.length !== 1) {
        search = search + '&';
      }
      search = search + `call-id=${initialCallId}`;
    }
    if (filterDate) {
      if (search.length !== 1) {
        search = search + '&';
      }
      search = search + `time=${filterDate}`;
    }

    if (filterStarred) {
      if (search.length !== 1) {
        search = search + '&';
      }
      search = search + `starred=true`;
    }
    navigate(pathname + search, { replace: true });

  }

  const handleLiveToggle = () => {
    if (!live) {
      setInitialCallId(false);
      setLive(true);
      if (filterDate) {
        dispatch(setDateFilter(false)); // the filter effect refetches
      } else {
        dispatch(getCalls({}));
      }
    }
  }

  const handleCalendarClose = (didUpdate) => {
    setCalendarVisible(!calendarVisible);

    if (didUpdate) {
      setLive(false);
    }
  }

  const handleGroupClose = (didUpdate) => {
    setGroupVisible(!groupVisible);
  }

  const handleFilterClose = (didUpdate) => {
    setFilterVisible(!filterVisible);
  }


  const handleNewer = () => {
    if (positionRef.current) {
      pageYOffset.current = { direction: "top", position: positionRef.current.clientHeight };
    }
    if (!live) {
      dispatch(getNewerCalls({}));
    }
  }

  const handleOlder = () => {
    if (positionRef.current) {
      pageYOffset.current = { direction: "bottom", position: positionRef.current.clientHeight };
    }
    dispatch(getOlderCalls({}));
  }

  useLayoutEffect(() => {
    if (pageYOffset.current && positionRef.current) {
      const scrollAmount = parseInt(positionRef.current.clientHeight) - parseInt(pageYOffset.current.position);
      if (pageYOffset.current.direction === "top") {
        window.scrollBy({ left: 0, top: scrollAmount, behavior: "auto" });
        pageYOffset.current = { direction: "bottom", position: positionRef.current.clientHeight }; // reset PageY to be the current height incase callsData changes for other reasons
      } else {
        pageYOffset.current = { direction: "bottom", position: positionRef.current.clientHeight };
        //window.scrollBy(0, -1 * scrollAmount);
      }
    }
  }, [callsData])




  const setStateFromUri = () => {
  
    let filter = {
      filterDate: false,
      filterType: 0,  // this is "all"
      filterTalkgroups: [],
      filterGroupId: false,
      filterStarred: false,
      filterCallId: false,
      shortName: shortName
    };

    let isLive = true;
    let callId = false;

    // is there a star filter?
    if (uri.hasOwnProperty('starred')) {
      const starred = uri['starred'];
      filter.filterStarred = starred === 'true' ? true : false;
      if (!urlOptions) setUrlOptions(true);
    }

    // is there a time based filter?
    if (uri.hasOwnProperty('time')) {
      const date = new Date(parseInt(uri['time']));
      filter.filterDate = date.getTime();
      isLive = false;
      //filter.live = false;
      if (!urlOptions) setUrlOptions(true);
    }

    // is this just for one call?
    if (uri.hasOwnProperty('call-id')) {
      const _id = uri['call-id'];
      callId = _id;
      filter.filterCallId = false;
      setAutoPlay(false);
      isLive = false;
      if (!urlOptions) setUrlOptions(true);
    }

    // is there a Filter set?
    if ((uri.hasOwnProperty('filter-code')) && (uri.hasOwnProperty('filter-type'))) {
      if (!urlOptions) setUrlOptions(true);

      // The Filter is a group
      if (uri['filter-type'] === "group") {
        filter.filterType = 1;
        filter.filterGroupId = uri["filter-code"];
      }

      // The Filter is talkgroups
      if (uri['filter-type'] === 'talkgroup') {
        const tg = uri["filter-code"].split(',').map(Number);
        filter.filterType = 2;
        filter.filterTalkgroups = tg;
      }
    }

    setLive(isLive);
    setGroupGone(false);
    setInitialCallId(callId);
    dispatch(setFilter(filter));
    setInitShortName(shortName);
  }




  // Initialise the filter state from the URL whenever the system changes
  useEffect(() => {
    setStateFromUri();
  }, [shortName]);

  // Socket wiring: one shared connection, every handler removed on unmount
  useEffect(() => {
    const onConnect = () => {
      console.log("Socket Connect");
      setIsConnected(true);
    };
    const onDisconnect = () => {
      console.log("Socket Disconnect");
      setIsConnected(false);
    };
    // "reconnect" is a Manager event in socket.io v4. "connect" also fires after a
    // reconnect; the start effect below re-sends `start` when isConnected flips back on.
    const onReconnect = (attempts) => {
      console.log("Socket Reconnected after attempts: " + attempts);
      setIsConnected(socket.connected);
    };
    const onMessage = (data) => {
      let message;
      try {
        message = JSON.parse(data);
      } catch (e) {
        return;
      }
      if (!message || message.type !== 'calls') return;
      if (!liveRef.current) return; // ignore anything that arrives after leaving live mode
      if (starredRef.current && !message.star) return; // starred-only view: the server doesn't filter live calls
      // keep the scroll position steady when the user is scrolled down the list
      if (positionRef.current && window.scrollY > 0) {
        pageYOffset.current = { direction: "top", position: positionRef.current.clientHeight };
      }
      const playingId = store.getState().callPlayer.currentCallId;
      dispatch(addCall(message, [playingId, initialCallIdRef.current]));
      setSelectCallId(message._id);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.io.on('reconnect', onReconnect);
    socket.on('new message', onMessage);
    connectSocket();
    setIsConnected(socket.connected);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.io.off('reconnect', onReconnect);
      socket.off('new message', onMessage);
    };
  }, []);

  // (Re)load the call list when the system or a filter changes
  useEffect(() => {
    if (!ready) return;
    dispatch(getCalls({}));
  }, [ready, shortName, filterGroupId, talkgroupKey, filterType, filterDate, filterStarred])

  // Tell the server what to send. Re-runs after a reconnect (isConnected) without refetching.
  useEffect(() => {
    if (!ready || !live || !isConnected) return;
    startSocket();
    return () => {
      stopSocket();
    };
  }, [ready, live, isConnected, shortName, filterGroupId, talkgroupKey, filterType, filterStarred])

  // Update the Browser URI only when the user changes something that belongs in it
  useEffect(() => {
    if (!ready) return;
    updateUri();
  }, [ready, filterGroupId, talkgroupKey, filterType, filterDate, filterStarred, initialCallId])

  // Retry a failed list load automatically, and let the user dismiss the message.
  // A 4xx won't fix itself, so it is not retried. A group that was deleted (a stale
  // or malformed bookmark or shared link) falls back to all calls. The first failure is retried
  // quickly without a message; the message only shows if the retry fails too.
  const errorStatus = callsError ? callsError.status : null;
  const isClientError = errorStatus >= 400 && errorStatus < 500;
  const willRetry = callsError && callsError.source === 'getCalls' && !isClientError;
  useEffect(() => {
    setErrorDismissed(false);
    if (!callsError || callsError.source !== 'getCalls') return;
    if ((errorStatus === 404 || errorStatus === 400) && filterType === 1) {
      console.log("Group " + filterGroupId + " no longer exists, showing all calls");
      dispatch(clearCallsError());
      dispatch(setAllFilter());
      setGroupGone(true);
      return;
    }
    if (isClientError) return;
    const timer = setTimeout(() => dispatch(getCalls({})), failedLoads > 1 ? 10000 : 2000);
    return () => clearTimeout(timer);
  }, [callsError])
  const showError = callsError && !errorDismissed && !(willRetry && failedLoads < 2);

  const handleRetry = () => {
    dispatch(clearCallsError());
    if (callsError && callsError.source === 'getOlderCalls') {
      dispatch(getOlderCalls({}));
    } else if (callsError && callsError.source === 'getNewerCalls') {
      dispatch(getNewerCalls({}));
    } else {
      dispatch(getCalls({}));
    }
  }

  useEffect(() => {
    if (!urlOptions && groupsData && (groupsData.length > 0)) {
      setGroupVisible(true);
    }
  }, [groupsData])


  const setPositionRef = node => positionRef.current = node;


  let archiveLabel = "";
  if (filterDate) {
    const filterDateObj = new Date(filterDate);
    archiveLabel = filterDateObj.toLocaleDateString() + " " + filterDateObj.toLocaleTimeString()
  }

  const archive = process.env.REACT_APP_ARCHIVE_DAYS

  let filterLabel = "All"
  switch (filterType) {
    case 1:
      filterLabel = "Group"
      break;

    case 2:
      filterLabel = "Talkgroups"
      break;
    default:
    case 0:
      filterLabel = "All"
  }

  return (
    <div ref={setPositionRef}>
      <FilterModal shortName={shortName} open={filterVisible} onClose={handleFilterClose} />
      <CalendarModal open={calendarVisible} onClose={handleCalendarClose} archive={archive} key={shortName} />
      <GroupModal shortName={shortName} open={groupVisible} onClose={handleGroupClose} />

      <Drawer opened={sidebarOpened} onClose={() => setSidebarOpened(false)} position="left" size={150}
        withCloseButton={false} padding={0} lockScroll={false} overlayProps={{ backgroundOpacity: 0 }}
        transitionProps={{ duration: 50 }} classNames={{ content: "calls-sidebar" }}>
        <nav onClick={handlePusherClick}>
          <div className="calls-sidebar__close">
            <UnstyledButton onClick={handlePusherClick} aria-label="Close menu"><IconX size={11} stroke={3.5} aria-hidden /></UnstyledButton>
          </div>
          <Link to="/" className="calls-sidebar__item">Home</Link>
          <Link to="/systems" className="calls-sidebar__item">Systems</Link>
          <Link to="/events" className="calls-sidebar__item">Events</Link>
          <Link to="/about" className="calls-sidebar__item">About</Link>
        </nav>
      </Drawer>
      <div className="calls-menu">
        <UnstyledButton className="calls-menu__item calls-menu__item--icon" onClick={handleSidebarToggle} aria-label="Menu">
          <IconMenu2 size={17} stroke={2.5} aria-hidden />
        </UnstyledButton>
        <UnstyledButton className="calls-menu__item calls-menu__item--divided" name='filter-btn' onClick={handleFilterToggle} aria-label="Filter">
          <IconFilterFilled size={15} aria-hidden />
          <span className="desktop-only">Filter</span>
          <Badge className="desktop-only calls-menu__label" color="#767676" radius="sm" tt="none" size="md">{filterLabel}</Badge>
        </UnstyledButton>
        <div className="desktop-only calls-menu__title">
          {system && system.name}
        </div>
        <div className="calls-menu__right">
          <UnstyledButton className="calls-menu__item calls-menu__item--right" name='atcivity-btn' onClick={handleActivityToggle} data-active={activityVisible || undefined} aria-pressed={activityVisible} aria-label="Activity">
            <IconChartLine size={15} stroke={2.5} aria-hidden />
            <span >Activity</span>
          </UnstyledButton>
          <UnstyledButton className="calls-menu__item calls-menu__item--right" name='archive-btn' onClick={handleCalendarToggle} data-active={!live || undefined} aria-pressed={!live} aria-label="Archive">
            <IconCalendar size={15} stroke={2.5} aria-hidden />
            <span className="desktop-only">
              {
                archiveLabel
                  ? archiveLabel
                  : "Archive"
              }
            </span>
          </UnstyledButton>
          <UnstyledButton className="calls-menu__item calls-menu__item--right" name='live-btn' onClick={handleLiveToggle} data-active={live || undefined} aria-pressed={live} aria-label="Live">
            <IconMicrophone size={15} stroke={2.5} aria-hidden />
            <span className="desktop-only">Live</span>
          </UnstyledButton>
        </div>
      </div>

      {groupGone && filterType !== 1 && !showError &&
        <Alert color="blue" withCloseButton closeButtonLabel="Dismiss" onClose={() => setGroupGone(false)}
          title="That group no longer exists"
          style={{ position: 'fixed', top: 56, left: 14, right: 14, zIndex: 900 }}>
          <Text size="md">Showing all calls instead.</Text>
        </Alert>
      }
      {showError &&
        <Alert color="yellow" withCloseButton closeButtonLabel="Dismiss" onClose={() => setErrorDismissed(true)}
          title={`Couldn't load calls${willRetry ? ' — retrying' : ''}`}
          style={{ position: 'fixed', top: 56, left: 14, right: 14, zIndex: 900 }}>
          <Text size="md">{callsError.message} <Button size="compact-xs" variant="default" onClick={handleRetry}>Retry</Button></Text>
        </Alert>
      }
      {callsLoading && callsData.ids.length === 0 &&
        <Center mt={112}><Loader color="gray" size={32} /></Center>
      }
      {activityVisible
        ? <Activity navigate={handleActivityNavigate} />
        : <CallPlayer system={system} callsData={callsData} selectCallId={selectCallId} initialCallId={initialCallId} handleNewer={handleNewer} handleOlder={handleOlder} />
      }
    </div>
  );
}


export default Calls;
