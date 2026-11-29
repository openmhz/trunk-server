import React, { useState } from "react";
import { Table } from "@mantine/core";
import { IconX } from "@tabler/icons-react";



const PlaylistItem = (props) => {
  const call = props.call;
  const tgAlpha = props.tgAlpha;
  const removeItem = props.removeItem;
  const index = props.index;
  const [removeVisible, setRemoveVisible] = useState(false);



  const handleRemoveClicked = (e) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    removeItem(call);
  }

  let removeButton;




  if (removeVisible) {
    removeButton = <IconX size={15} stroke={3} color="#db2828" aria-hidden style={{ verticalAlign: "middle" }} />
  } else {
    removeButton = <IconX size={15} stroke={3} color="#767676" aria-hidden style={{ verticalAlign: "middle" }} />
  }



  const time = new Date(call.time);
  const callTime = time.toLocaleTimeString();
  return (
    <Table.Tr key={index} >
      <Table.Td>{call.len} </Table.Td>
      <Table.Td>{tgAlpha}</Table.Td>
      <Table.Td>{callTime}</Table.Td>
      <Table.Td onMouseEnter={() => setRemoveVisible(true)} onMouseLeave={() => setRemoveVisible(false)} onClick={handleRemoveClicked} aria-label="Remove">{removeButton}</Table.Td>
    </Table.Tr>


  );
}

export default PlaylistItem;
