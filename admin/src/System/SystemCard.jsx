import { Card, Title, Text, Group } from "@mantine/core";
import { IconMapPinFilled } from "@tabler/icons-react";
import SystemStatus from "./SystemStatus";




const SystemCard = (props) => {
  var location = "";
  const { system } = props;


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
        location = "unknown";
    }
  }
  // The whole card opens the system; it's a button so the keyboard can reach it.
  return (
    <Card withBorder shadow="xs" padding="md" component="button" type="button" onClick={props.onClick}
      className="clickable-card" style={{ textAlign: "left", cursor: "pointer", width: "100%", height: "100%" }}>
      <Card.Section withBorder inheritPadding py="sm">
        <Title order={3}>{system.name}</Title>
        {system.screenName && <Text c="dimmed">{system.screenName}</Text>}
      </Card.Section>
      <Card.Section withBorder inheritPadding py="sm" style={{ flex: 1 }}>
        <Text>{system.description}</Text>
      </Card.Section>
      <Card.Section inheritPadding py="sm">
        <Group gap={4} c="dimmed" mb="xs">
          <IconMapPinFilled size={14} aria-hidden />
          <Text c="dimmed">{location}</Text>
        </Group>
        <SystemStatus system={system} />
      </Card.Section>
    </Card>
  );

}

export default SystemCard;
