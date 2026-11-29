import React, {  useState } from "react";
import { getErrorMessage } from "../Components/helpers";
import SystemForm from "./SystemForm";
import { Title } from "@mantine/core";
import { TextContainer } from "@openmhz/shared/ui";
import { useUpdateSystemMutation, useGetSystemsQuery, } from '../features/api/apiSlice'
import { useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom';

const UpdateSystem = (props) => {

  const { screenName } = useSelector((state) => state.user);
  const { shortName } = useParams();
  const { data: systemsData, isSuccess: isSystemsSuccess } = useGetSystemsQuery();
  const [updateSystem] = useUpdateSystemMutation();
  const [requestMessage, setRequestMessage] = useState("");

  const navigate = useNavigate();
  let system = false;
  if (isSystemsSuccess) {
    system = systemsData.systems.find(sys => sys.shortName === shortName);
  }


  const handleSystemSubmit = async (system) => {
    try {
      await updateSystem(system).unwrap();
      navigate("/system/" + shortName)
    } catch (error) {
      const message = getErrorMessage(error);
      console.log(message);
      setRequestMessage(message);
    }
  }


  return (
    <TextContainer>
      <Title order={1} mb="md">Update System</Title>
      <SystemForm onSubmit={handleSystemSubmit} system={system} isEditing={true} requestMessage={requestMessage} screenName={screenName} />
    </TextContainer>
  )

}

export default UpdateSystem
