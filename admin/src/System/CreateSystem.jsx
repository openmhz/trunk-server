import React, {   useState } from "react";

import { Title, Text, Divider, Stack } from "@mantine/core";
import { TextContainer } from "@openmhz/shared/ui";
import {  useCreateSystemMutation} from '../features/api/apiSlice'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom';
import SystemForm from "./SystemForm";
import { getErrorMessage, TRUNK_RECORDER_URL } from "../Components/helpers";

// ----------------------------------------------------
const CreateSystem = () => {
  const navigate = useNavigate();
  const [createSystem ] = useCreateSystemMutation();
  const { screenName } = useSelector((state) => state.user);

  const [requestMessage, setRequestMessage] = useState("");

  const handleSubmit = async (system) => {
      try {
        const newSystem = await createSystem(system).unwrap();
        navigate("/system/" + newSystem.shortName, { state: { justCreated: true } })
      } catch (error) {
        const message = getErrorMessage(error);
        console.log(message);
        setRequestMessage(message);
      }
  }

    return (
      <div>
        <TextContainer>
          <Stack gap="sm">
            <Title order={2}>Add your radio system</Title>
            <Text>
              Record your community's radio systems and share them! All it
              takes is a spare computer and a cheap SDR. The software you need,
              along with an explanation of how to set it up, is available{" "}
              <a href={TRUNK_RECORDER_URL} target="_blank" rel="noopener noreferrer">here</a>.
            </Text>
            <Text>
              Fill in the details below to create your system. On the next
              page you will get the API key and the settings to paste into
              Trunk Recorder so it can start sharing your recordings.
            </Text>
          </Stack>
          <Divider my="md" />

          <Title order={1} mb="md">Create System</Title>
          <SystemForm onSubmit={handleSubmit} requestMessage={requestMessage} screenName={screenName}/>
        </TextContainer>
      </div>
    );
  
}

export default CreateSystem;
