import React, { useState } from "react";
import { Text, Button, Alert } from "@mantine/core";
import TextContainer from "../App/TextContainer";
import { IconMail } from "@tabler/icons-react";
import { useSelector } from 'react-redux'
import Notice from "../App/Notice";
import { useResendConfirmEmail } from "./ResendConfirmEmail";

const SentConfirmEmail = () => {
  const { email, userId } = useSelector((state) => state.user);
  const { resend, error, sending } = useResendConfirmEmail();
  const [resent, setResent] = useState(false);

  const handleResend = async () => {
    setResent(false);
    if (await resend(userId)) {
      setResent(true);
    }
  };

  return (
    <TextContainer>
      <Notice icon={IconMail} title={resent ? "Another confirmation email sent!" : "Confirmation email sent!"}>
        <Text>
          We sent an email{email ? <> to <strong>{email}</strong></> : " to the address you gave us"}.<br />
          Please click on the link in the email to verify the email address.
        </Text>
        <Text>Nothing after a few minutes? Check your spam folder, then:</Text>
        <div>
          <Button
            onClick={handleResend}
            loading={sending}
            disabled={sending}
          >
            Resend
          </Button>
        </div>
        {error && <Alert color="red">{error}</Alert>}
      </Notice>
    </TextContainer>
  );
};

export default SentConfirmEmail;
