import React from "react";
import { Paper } from "@mantine/core";
import CallInfoPane from "../Call/components/CallInfoPane"
// ----------------------------------------------------
function EventCallInfo(props) {
  return (
    <Paper withBorder shadow="xs" p={14}>
        <CallInfoPane call={props.call} />
    </Paper>

  );
}

export default EventCallInfo;
