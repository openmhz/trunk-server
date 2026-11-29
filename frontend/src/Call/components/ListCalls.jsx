import React, { useLayoutEffect } from "react";
import { useParams } from 'react-router-dom';
import CallItem from "./CallItem";
import { Table } from "@mantine/core";
import { IconStarFilled, IconList } from "@tabler/icons-react";
import "../CallPlayer.css";
import { useGetTalkgroupsQuery } from '../../features/api/apiSlice'
import { useSelector } from 'react-redux'


// ----------------------------------------------------
const ListCalls = (props) => {
  const activeCallId = props.activeCallId;
  const { shortName } = useParams();
  const centerCall = useSelector((state) => state.callPlayer.centerCall);
  const { data: talkgroupsData } = useGetTalkgroupsQuery(shortName);
  const buildingPlaylist = useSelector((state) => state.callPlayer.buildingPlaylist);

  useLayoutEffect(() => {
    if (!centerCall || !activeCallId) return;
    // rows carry data-callid, so no per-row ref wrapper is needed
    const rows = document.querySelectorAll('#calls tr[data-callid]');
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].dataset.callid === activeCallId) {
        rows[i].scrollIntoView({ block: "center" });
        break;
      }
    }
  }, [activeCallId]);

  const callsData = props.callsData;
  return (

    <Table id="calls">
      <Table.Thead >
        <Table.Tr>
          <Table.Th> </Table.Th>
          <Table.Th>Len</Table.Th>
          <Table.Th>Talkgroup</Table.Th>
          <Table.Th>Time</Table.Th>
          <Table.Th><IconStarFilled size={15} aria-label="Starred" style={{ verticalAlign: "middle" }} /></Table.Th>
          {buildingPlaylist && <Table.Th><IconList size={15} stroke={2.5} aria-label="In event" style={{ verticalAlign: "middle" }} /></Table.Th>}
        </Table.Tr>
      </Table.Thead>
      {callsData &&
        <Table.Tbody>
          {
            callsData.ids.map((callId) => (
              <CallItem key={callId} callId={callId} activeCall={callId === activeCallId} talkgroups={talkgroupsData} onClick={props.playCall} />
            ))
          }
        </Table.Tbody>
      }
    </Table>

  );

}

export default ListCalls;
