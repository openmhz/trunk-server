import React from "react";
import { Table } from "@mantine/core";
import { IconPlayerPlayFilled } from "@tabler/icons-react";

import { useGetTalkgroupsQuery } from '../features/api/apiSlice'


const EventCallItem = (props) => {
  const call = props.call;
  const activeCall = props.activeCall;
  const { data: talkgroupsData, isSuccess: isTalkgroupsSuccess } = useGetTalkgroupsQuery(call.shortName);


  const time = new Date(call.time);

  // the playing call gets Semantic's light green "positive" row
  let rowStyle = { cursor: "pointer" };
  if (activeCall) {
    rowStyle = { ...rowStyle, background: "#fcfff5", color: "#2c662d" };
  }
  let talkgroup;
  if ((typeof talkgroupsData == 'undefined') || (typeof talkgroupsData.talkgroups[call.talkgroupNum] == 'undefined')) {
    talkgroup = call.talkgroupNum;
  } else {
    talkgroup = talkgroupsData.talkgroups[call.talkgroupNum].description;
  }

  const cirlceStyle = {width:"4px",
              margin:"6px",
              height: "4px",
              borderRadius:"50%"}


  let playStatus = (<></>)
  if (activeCall) {
    playStatus = (<IconPlayerPlayFilled size={12} color="#21ba45" aria-hidden />)

  } else {
    playStatus = (<div style={cirlceStyle}/>)
  }

  return (
    <Table.Tr ref={props.rowRef} onClick={(e) => props.onClick({ call: call }, e)} style={rowStyle}>
      <Table.Td>{playStatus}</Table.Td>
      <Table.Td>  {call.len} </Table.Td>
      <Table.Td> {talkgroup} </Table.Td>
      <Table.Td> {time.toLocaleTimeString()} </Table.Td>
      <Table.Td> {call.shortName}</Table.Td>
    </Table.Tr>
  );
}

export default EventCallItem;
