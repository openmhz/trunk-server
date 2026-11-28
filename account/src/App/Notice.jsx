import { Paper, Group, Stack, Title } from "@mantine/core";

// A grey message box with a large icon on the left, like Semantic UI's
// <Message icon>. For errors and confirmations use Mantine's <Alert>.
const Notice = ({ icon: Icon, title, children, ...props }) => (
  <Paper withBorder bg="gray.0" py="md" px="xl" mb="md" {...props}>
    <Group wrap="nowrap" gap="lg" align="center">
      {Icon && <Icon size={52} stroke={1.75} color="var(--mantine-color-gray-7)" style={{ flexShrink: 0 }} aria-hidden />}
      <Stack gap="xs" style={{ flex: 1, minWidth: 0 }}>
        {title && <Title order={3}>{title}</Title>}
        {children}
      </Stack>
    </Group>
  </Paper>
);

export default Notice;
