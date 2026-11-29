import { Badge, Group } from "@mantine/core";
import { IconCircleFilled, IconClock, IconCircle, IconExternalLink } from "@tabler/icons-react";
import { timeAgo, publicSystemUrl } from "../Components/helpers";

// Shows whether uploads are arriving, plus (optionally) a link to the public page for the system.
const SystemStatus = ({ system, showLink = false }) => {
  const badge = (color, Icon, text) => (
    <Badge color={color} c={color === "green" ? undefined : "gray.8"} tt="none" size="lg" radius="sm" fw={700}
      leftSection={<Icon size={12} aria-hidden />}>
      {text}
    </Badge>
  );
  let label;
  if (system.active) {
    label = badge("green", IconCircleFilled, "Receiving calls");
  } else if (system.lastActive) {
    label = badge("gray.2", IconClock, "Last call " + timeAgo(system.lastActive));
  } else {
    label = badge("gray.2", IconCircle, "No calls received yet");
  }
  return (
    <Group component="span" gap="md" display="inline-flex">
      {label}
      {showLink && (
        <a href={publicSystemUrl(system.shortName)} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          View public page <IconExternalLink size={16} aria-hidden />
        </a>
      )}
    </Group>
  );
};

export default SystemStatus;
