import React, { useState } from "react";
import { Alert, Box, Button, Card, Code, CopyButton as MantineCopyButton, Group, List, Text, Textarea, Title } from "@mantine/core";
import { IconCheck, IconCopy, IconCircleCheck } from "@tabler/icons-react";
import { TextContainer } from "@openmhz/shared/ui";
import ConfirmModal from "../Components/ConfirmModal";
import { useRegenerateKeyMutation } from "../features/api/apiSlice";
import { getErrorMessage, uploadConfigExample, TRUNK_RECORDER_URL } from "../Components/helpers";
import SystemStatus from "./SystemStatus";

const CopyButton = ({ text, label = "Copy" }) => (
  <MantineCopyButton value={text} timeout={2000}>
    {({ copied, copy }) => (
      <Button size="compact-sm" variant="default" type="button" onClick={copy}
        leftSection={copied ? <IconCheck size={14} /> : <IconCopy size={14} />}>
        {copied ? "Copied" : label}
      </Button>
    )}
  </MantineCopyButton>
);

const GetStarted = ({ system, isNew }) => {
  const [regenerateKey, { isLoading }] = useRegenerateKeyMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState("");
  const [newKey, setNewKey] = useState(false);
  const example = uploadConfigExample(system);

  const handleRegenerate = async () => {
    setConfirmOpen(false);
    setError("");
    try {
      await regenerateKey(system.shortName).unwrap();
      setNewKey(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const field = (title, children) => (
    <Card.Section withBorder inheritPadding py="md">
      <Title order={4} mb="xs">{title}</Title>
      {children}
    </Card.Section>
  );
  const value = (text) => (
    <Group gap="sm"><Code fz="md">{text}</Code><CopyButton text={text} /></Group>
  );

  return (
    <TextContainer>
      {isNew && (
        <Alert color="green" icon={<IconCircleCheck />} title="Your system has been created" mb="md">
          Follow the steps below to start sending calls.
        </Alert>
      )}
      <Title order={2} mb="sm">Get started</Title>
      <Box mb="md"><SystemStatus system={system} showLink /></Box>

      <Card withBorder shadow="xs" padding="md" mb="lg">
        {field("Short Name", value(system.shortName))}
        {field("API Key", (
          <>
            {value(system.key)}
            <Button size="compact-sm" color="orange" mt="sm" onClick={() => setConfirmOpen(true)} loading={isLoading} disabled={isLoading}>
              Regenerate key
            </Button>
            {newKey && <Alert color="green" mt="sm">A new key has been generated. Update your recorder's config with it.</Alert>}
            {error && <Alert color="red" mt="sm">{error}</Alert>}
          </>
        ))}
        {field("Upload Server", value(process.env.REACT_APP_BACKEND_SERVER || ""))}
        {field("Trunk Recorder config.json", (
          <>
            <Text mb="sm">Add these to your Trunk Recorder <Code>config.json</Code>: the system entry goes in the <Code>systems</Code> list and <Code>uploadServer</Code> sits at the top level.</Text>
            <Textarea rows={10} readOnly value={example} aria-label="Trunk Recorder config" styles={{ input: { fontFamily: "var(--mantine-font-family-monospace)" } }} />
            <Group mt="sm"><CopyButton text={example} label="Copy config" /></Group>
          </>
        ))}
      </Card>

      <Title order={3} mb="sm">Next steps</Title>
      <List type="ordered" spacing="xs" mb="md">
        <List.Item>Paste the snippet above into your Trunk Recorder <Code>config.json</Code>. The <Code>shortName</Code> in the <Code>systems</Code> entry must match exactly.</List.Item>
        <List.Item>Start Trunk Recorder. Calls will appear on your public page as they are recorded.</List.Item>
        <List.Item>Open the Talkgroups tab and import your talkgroups CSV (the same one Trunk Recorder uses) so calls get names.</List.Item>
      </List>
      <Text>
        Need help? See the <a href={TRUNK_RECORDER_URL} target="_blank" rel="noopener noreferrer">Trunk Recorder documentation</a>.
      </Text>

      <ConfirmModal
        open={confirmOpen}
        header="Regenerate API key?"
        content="Your recorder will stop uploading until you update its config with the new key. The old key may keep working for up to a minute."
        confirmButton="Regenerate"
        confirmColor="orange"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleRegenerate}
      />
    </TextContainer>
  );
};

export default GetStarted;
