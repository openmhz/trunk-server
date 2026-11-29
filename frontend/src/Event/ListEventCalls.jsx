import React, { useEffect, useRef } from "react";
import EventCallItem from "./EventCallItem";
import { Table } from "@mantine/core";
import "../Call/CallPlayer.css";

// ----------------------------------------------------
const ListEventCalls = (props) => {
    const activeCallRef  = useRef();

  //https://stackoverflow.com/questions/36559661/how-can-i-dispatch-from-child-components-in-react-redux
  //https://stackoverflow.com/questions/42597602/react-onclick-pass-event-with-parameter

    useEffect(() => {
      if (activeCallRef.current) {
        activeCallRef.current.scrollIntoView({
          block: "center",
        });
    }
  });


    return (

        <Table id="calls" withTableBorder verticalSpacing={11} horizontalSpacing={11} style={{paddingBottom: '75px'}} >
          <Table.Thead>
            <Table.Tr>
              <Table.Th> </Table.Th>
              <Table.Th>Len</Table.Th>
              <Table.Th>Talkgroup</Table.Th>
              <Table.Th>Time</Table.Th>
              <Table.Th>System</Table.Th>
            </Table.Tr>
          </Table.Thead>
          {props.eventData &&
          <Table.Tbody>

            { props.eventData.calls.map((call, index) => {
              if (call._id === props.activeCallId) {
                return <EventCallItem rowRef={activeCallRef} activeCall={true} call={call} key={call._id} onClick={props.playCall} showStar={false}/>
              } else {
                return <EventCallItem activeCall={false} call={call} key={call._id} onClick={props.playCall} showStar={false}/>
              }
            })

          }

          </Table.Tbody>
        }
        </Table>


  );

}

export default ListEventCalls;
