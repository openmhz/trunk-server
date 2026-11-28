import { useState } from "react";
import { Container, Paper, Stack, Title, Text, TextInput, Button, Alert } from "@mantine/core";
import { IconBolt, IconArrowLeft } from "@tabler/icons-react";
import { sendResetPassword } from "../features/user/userSlice";
import { Link } from "react-router-dom";
import { useDispatch } from 'react-redux'



const SendResetPassword = () => {
  const dispatch = useDispatch();
  const [checkInputMessages, setCheckInputMessages] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleSendResetPassword = async () => {
    if (email === "") {
      setEmailError(true);
      setCheckInputMessages("Email is required");
    } else {
      const result = await dispatch(sendResetPassword({ email })).unwrap();
      if (result.success) {
        setResetSent(true);
        setEmailError(true);
      } else {
        setCheckInputMessages(result.message);
        console.error(result);
      }
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    handleSendResetPassword();
  };

  var resetMessage = null;
  if (checkInputMessages.length) {
    resetMessage = (
      <Alert color="yellow" icon={<IconBolt />} title="Problems..." mt="md">
        {checkInputMessages}
      </Alert>
    );
  }

  return (
    <Container size={480} mt="xs">
      {!resetSent ? (
        <div>
          <Title order={2} mb="md">Forgot your password?</Title>
          <Paper component="form" withBorder shadow="sm" p="md" onSubmit={onSubmit} noValidate>
            <Stack gap="sm">
              <Text>Enter the email address for your account.</Text>
              <TextInput
                type="email"
                name="email"
                autoComplete="email"
                onChange={e => setEmail(e.target.value)}
                value={email}
                error={emailError}
                label="Email"
                placeholder="Email..."
              />
              <Button type="submit" size="md" fullWidth>
                Reset Password
              </Button>
            </Stack>
          </Paper>
          {resetMessage}
        </div>
      ) : (
        <Paper withBorder shadow="sm" p="xl">
          <Title order={2} mb="sm">Reset Link Sent</Title>
          <Text mb="lg">
            An email with a link to reset your password was sent to: {email}
          </Text>
          <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <IconArrowLeft size={16} aria-hidden />
            Back to OpenMHz
          </Link>
        </Paper>
      )}
    </Container>
  );
}

export default SendResetPassword;
