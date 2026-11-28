import { useState } from "react";
import { registerUser } from "../features/user/userSlice";
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux'
import { Title, Text } from "@mantine/core";
import TextContainer from "../App/TextContainer";
import { IconTrophy } from "@tabler/icons-react";
import Notice from "../App/Notice";

import UserForm from "./UserForm";

function Register(props) {
  const [requestMessage, setRequestMessage] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const onRegisterSubmit = async (user) => {
    const result = await dispatch(registerUser(user)).unwrap();
    if (result.success) {
      // the store now has userId/email (registerUser.fulfilled). If the email
      // couldn't be sent, the waiting page explains and offers Resend.
      navigate(result.emailSent === false ? "/wait-confirm-email" : "/sent-confirm-email");
    } else {
      console.error(result);
      setRequestMessage(typeof result.message === "string" ? result.message : "Registration failed. Please try again.");
    }
  };

  return (
    <TextContainer>
      <Notice icon={IconTrophy} title="Welcome!">
        <Text>Creating an account on OpenMHz is the first step in sharing radio system recordings using Trunk Recorder.</Text>
        <Text>After creating an account, head over <a href="https://github.com/TrunkRecorder/trunk-recorder">here</a> to learn more about Trunk Recorder</Text>
        <Text>- Luke</Text>
      </Notice>
      <Title order={1} pt="md" mb="md">Register</Title>
      <UserForm onSubmit={onRegisterSubmit} requestMessage={requestMessage} isWaiting={props.isWaiting} />
    </TextContainer>
  );
}

export default Register;
