import React, { useState, useEffect } from "react";
import { Group, Loader, Text, Button, Alert } from "@mantine/core";
import TextContainer from "../App/TextContainer";
import { IconCheck, IconExclamationMark } from "@tabler/icons-react";
import Notice from "../App/Notice";
import { Link, useParams } from "react-router-dom";
import { confirmEmail } from "../features/user/userSlice";
import { useDispatch } from 'react-redux'
import { useResendConfirmEmail } from "./ResendConfirmEmail";

// Turns the server's terse messages into something a person can act on.
// kind: "success" | "resend" (a new email will help) | "error"
const interpret = (result) => {
  if (result && result.success) {
    return { kind: "success", text: "You have successfully confirmed your email address." };
  }
  switch (result && result.message) {
    case "already confirmed email":
      return { kind: "success", text: "Your email address is already confirmed." };
    case "token expired":
      return { kind: "resend", text: "This confirmation link has expired." };
    case "token mismatch":
      return { kind: "resend", text: "This confirmation link isn't valid. It may have been replaced by a newer email, so try the most recent one or request a new one." };
    case "User not found":
      return { kind: "error", text: "We couldn't find an account for this link. Please check that you copied the whole link, or register again." };
    default:
      return { kind: "error", text: "Something went wrong confirming your email address. Please try again in a few minutes." };
  }
};

const ConfirmEmail = (props) => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [outcome, setOutcome] = useState(null);
  const [resent, setResent] = useState(false);
  const { userId, token } = useParams();
  const { resend, error: resendError, sending } = useResendConfirmEmail();

  useEffect(() => {
    let cancelled = false;
    const checkConfirmation = async () => {
      let result;
      try {
        result = await dispatch(confirmEmail({ userId, token })).unwrap();
      } catch (e) {
        result = null;
      }
      if (!cancelled) {
        setOutcome(interpret(result));
        setLoading(false);
      }
    };
    checkConfirmation();
    return () => { cancelled = true; };
  }, [userId, token, dispatch]);

  const handleResend = async () => {
    if (await resend(userId)) {
      setResent(true);
    }
  };

  let body = null;
  if (loading) {
    body = (
      <Group justify="center" gap="sm" py="xl">
        <Loader size="sm" />
        <Text>Confirming Email Address</Text>
      </Group>
    );
  } else if (outcome && outcome.kind === "success") {
    body = (
      <Notice icon={IconCheck} title="Success">
        <Text>{outcome.text}</Text>
        <Button component={Link} to="/login?nextLocation=admin" size="md" fullWidth>
          Continue to login
        </Button>
      </Notice>
    );
  } else if (outcome) {
    body = (
      <Notice icon={IconExclamationMark} title="We couldn't confirm your email">
        <Text>{outcome.text}</Text>
        {outcome.kind === "resend" && !resent && (
          <Button
            size="md"
            onClick={handleResend}
            loading={sending}
            disabled={sending}
            fullWidth
          >
            Send a new confirmation email
          </Button>
        )}
        {resent && <Alert color="green">A new confirmation email is on its way. Please use the link in the newest email.</Alert>}
        {resendError && <Alert color="red">{resendError}</Alert>}
      </Notice>
    );
  }

  return (
    <TextContainer>
      {body}
    </TextContainer>
  );
}

export default ConfirmEmail;
