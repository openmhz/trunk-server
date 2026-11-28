import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux'
import { Title, Text, Button, Alert } from "@mantine/core";
import TextContainer from "../App/TextContainer";
import { IconMail } from "@tabler/icons-react";
import Notice from "../App/Notice";
import { useResendConfirmEmail } from "./ResendConfirmEmail";

const WaitConfirmEmail = () => {
  const navigate = useNavigate();
  const { email, userId, confirmEmailSent } = useSelector((state) => state.user);
  const { resend, error, sending } = useResendConfirmEmail();

  const handleSendConfirmEmail = async () => {
    if (await resend(userId)) {
      navigate("/sent-confirm-email");
    }
  };

  return (
    <TextContainer>
      <Notice icon={IconMail} title="Confirm your email address">
        {confirmEmailSent === false ? (
          <Text>
            Your account was created{email ? <> for <strong>{email}</strong></> : null}, but
            we couldn't send the confirmation email. Use Resend below to try again.
          </Text>
        ) : (
          <Text>
            We sent an email{email ? <> to <strong>{email}</strong></> : " to the address you gave us"}.
            <br />
            Please click on the link in the email to verify the email address.
          </Text>
        )}
        <Title order={3}>Didn't get an email?</Title>
        <Text>So, you have waited a bit and haven't gotten anything?</Text>
        <Text>...and you checked your spam folder?</Text>
        <Text>Well, click below.</Text>
        <div>
          <Button
            size="md"
            onClick={handleSendConfirmEmail}
            loading={sending}
            disabled={sending}
          >
            Resend Email Confirmation
          </Button>
        </div>
        {error && <Alert color="red">{error}</Alert>}
      </Notice>
    </TextContainer>
  );
};

export default WaitConfirmEmail;
