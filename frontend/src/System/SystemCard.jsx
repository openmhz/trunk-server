import React from "react";
import { Card, Badge, Group, Stack, Text, Tooltip, Button, Box } from "@mantine/core";
import { IconHeadphones, IconFileMusic, IconCalendarX, IconUser, IconMail, IconInfoCircle } from "@tabler/icons-react";


function SystemCard(props) {

  const { system, keepShort, onClick, onContactClick } = props;
  var location = "";
  var clientCount = "";
  var callAvg = "";
  let description = system.description;
  let statusMessage = ""; 
  
  if (system.status && system.status.length > 0) {
    statusMessage = system.status
    if (statusMessage.length > 25) {
      statusMessage = statusMessage.substring(0, 25) + "...";
    }
  }




  const handleContactClick = (event) => {
    event.stopPropagation();
    if (onContactClick) onContactClick(system);
  }

  const onCardClick = (event) => {
    onClick();
  }

  if (keepShort && (description.length > 100)) {
    description = description.substring(0, 96) + "...";
  }


 

  if (keepShort) {
    statusMessage = "";
  }

  if (system.callAvg) {
    callAvg = Math.round(system.callAvg * 10) / 10 + "/min"
  }
  if (system.clientCount === 1) {
    clientCount = "1 listener";
  } else if (system.clientCount > 1) {
    clientCount = system.clientCount + " listeners"
  }

  let status = (<></>)

  if (system.active) {
    status = (
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <div>{clientCount && <Group gap={4} wrap="nowrap"><IconHeadphones size={16} aria-hidden />{clientCount}</Group>}</div>
        <div>{callAvg && <Group gap={4} wrap="nowrap"><IconFileMusic size={16} aria-hidden />{callAvg}</Group>}</div>
      </Group>
    )
  } else {
    const lastActive = new Date(system.lastActive);
    status = (
      <Group gap={6} wrap="nowrap">
        <IconCalendarX size={16} aria-hidden /> <span>Last Active {lastActive.toLocaleDateString()}</span>
      </Group>
    )
  }

  if (system) {
    switch (system.systemType) {
      case "state":
        location = system.state;
        break;
      case "city":
        location = system.city + ", " + system.state;
        break;
      case "county":
        location = system.county + ", " + system.state;
        break;
      case "international":
        location = system.country;
        break;
      default:
        location = system.city + ", " + system.state;
    }
  }
  return (
    <Card withBorder shadow="sm" padding={0} className="clickable-card system-card" onClick={onCardClick}
      tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) onCardClick(e); }}
      style={{ cursor: "pointer" }}>
      <Stack gap={8} p={14}>
        <div>
          <Text className="header" fz={17} fw={700} lh={1.28}>{system.name}</Text>
          <Text fz={14} c="dimmed">{location} </Text>
        </div>
        {(system.screenName || system.allowContact) && (
          <Group gap={4}>
            {system.screenName && <Badge variant="light" color="gray" tt="none" radius="sm" size="sm" fw={700} leftSection={<IconUser size={10} aria-hidden />}>{system.screenName}</Badge>}
            {system.allowContact && <Badge component="button" type="button" variant="light" color="gray" tt="none" radius="sm" size="sm" fw={700} style={{ cursor: "pointer" }} onClick={handleContactClick} leftSection={<IconMail size={10} aria-hidden />}>Message</Badge>}
          </Group>
        )}
        <Text fz={14} mt={8}>{description}</Text>
        {statusMessage &&
          <div>
            <Tooltip label={system.status} multiline maw={300} withArrow>
              <Button variant="default" size="compact-xs" leftSection={<IconInfoCircle size={14} aria-hidden />}>{statusMessage}</Button>
            </Tooltip>
          </div>
        }
      </Stack>
      <Box px={14} py={10} fz={14} c="dimmed" style={{ borderTop: "1px solid rgba(34,36,38,.1)" }}>
        {status}
      </Box>
    </Card>
  );
}

export default SystemCard;
