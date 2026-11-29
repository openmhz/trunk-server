import React, { useState } from "react";
import { Badge, Checkbox, Table } from "@mantine/core";
import { IconStar, IconStarFilled, IconPlayerPlayFilled, IconAlertTriangle } from "@tabler/icons-react";


import { addStar, removeStar } from "../../features/calls/callsSlice";
import { addToPlaylist, removeFromPlaylist } from '../../features/callPlayer/callPlayerSlice';
import { useDispatch, useSelector } from 'react-redux'

const circleStyle = {
  width: "4px",
  margin: "6px",
  height: "4px",
  borderRadius: "50%",
  background: "#09f"
}

// A row selects its own call by id, so a new call (or a change to another row)
// does not re-render every row; props are primitives / stable references.
const CallItem = ({ callId, activeCall, talkgroups, onClick }) => {
  const call = useSelector((state) => state.calls.data.entities[callId]);
  const starredByMe = useSelector((state) => !!state.calls.starredByMe[callId]);
  const buildingPlaylist = useSelector((state) => state.callPlayer.buildingPlaylist);
  const inPlaylist = useSelector((state) => state.callPlayer.playlist.some((item) => item._id === callId));
  const [starVisible, setStarVisible] = useState(false);

  const dispatch = useDispatch();

  if (!call) return null; // trimmed away while the row was still mounted

  const time = new Date(call.time);

  const handleStarClicked = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    if (!starredByMe) {
      dispatch(addStar(callId));
    } else {
      dispatch(removeStar(callId));
    }
  }

  let rowSelected = "";
  let starButton;

  const onDragStart = (event) => {
    const dragged = event.currentTarget.dataset.callid;
    event.dataTransfer.setData("call-id", dragged);
  }

  const handlePlaylist = (e) => {
    e.stopPropagation();
    if (inPlaylist) {
      dispatch(removeFromPlaylist(call));
    } else {
      dispatch(addToPlaylist(call));
    }
  }

  if (!call.star && starVisible) {
    starButton = <IconStar size={15} stroke={2.25} aria-hidden style={{ verticalAlign: "middle" }} />
  }

  if (call.star) {
    starButton = <IconStarFilled size={15} color={starredByMe ? '#fbbd08' : undefined} aria-hidden style={{ verticalAlign: "middle" }} />
  } else if (starredByMe) {
    starButton = <IconStarFilled size={15} color='#fbbd08' aria-hidden style={{ verticalAlign: "middle" }} />
  }
  if (call.star && call.star > 1) {
    starButton = (<span className="call-star">
      <IconStarFilled size={15} color={starredByMe ? '#fbbd08' : undefined} aria-hidden />
      <Badge className="call-star__count" circle color='red.8' size='xs'>
        {call.star}
      </Badge>
    </span>)
  }

  if (activeCall) {
    rowSelected = "call-row--active";
  } else if (call.emergency) {
    rowSelected = "call-row--emergency";
  }
  let talkgroup;
  if (!talkgroups || !talkgroups.talkgroups || (typeof talkgroups.talkgroups[call.talkgroupNum] === 'undefined')) {
    talkgroup = call.talkgroupNum;
  } else {
    talkgroup = talkgroups.talkgroups[call.talkgroupNum].description;
  }

  let playStatus = (<></>)
  if (activeCall) {
    playStatus = (<IconPlayerPlayFilled size={12} color="#21ba45" aria-hidden style={{ verticalAlign: "middle" }} />)
  } else if (call.failed) {
    playStatus = (<span title="This call could not be played"><IconAlertTriangle size={12} stroke={2.5} color="#f2711c" aria-label="This call could not be played" style={{ verticalAlign: "middle" }} /></span>)
  } else if (!call.played) {
    playStatus = (<div style={circleStyle} />)
  }

  return (
    <Table.Tr draggable="true" onClick={(e) => onClick({ call: call }, e)} className={rowSelected || undefined} onDragStart={onDragStart} data-callid={call._id}>
      <Table.Td>{playStatus}</Table.Td>
      <Table.Td>{call.len}</Table.Td>
      <Table.Td>{talkgroup}</Table.Td>
      <Table.Td>{`${time.toLocaleTimeString()} ${time.toLocaleDateString() !== new Date().toLocaleDateString() ? time.getMonth() + 1 + '/' + time.getDate() : ''}`}</Table.Td>
      <Table.Td onMouseEnter={() => setStarVisible(true)} onMouseLeave={() => setStarVisible(false)} onClick={handleStarClicked} aria-label="Star">{starButton}</Table.Td>
      {buildingPlaylist && <Table.Td>
        <Checkbox checked={inPlaylist} onChange={handlePlaylist} onClick={(e) => e.stopPropagation()} aria-label="Add to event" />
      </Table.Td>}
    </Table.Tr>
  );
}

export default React.memo(CallItem);
