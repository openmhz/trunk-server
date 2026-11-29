import React, { Component, useState, useEffect } from "react";
import { useGetGroupsQuery, useGetSystemsQuery, } from '../../features/api/apiSlice'
import { setGroupFilter, setCenterCall, setBackgroundAutoplay } from "../../features/callPlayer/callPlayerSlice";
import { useSelector, useDispatch } from 'react-redux'

import { Modal, Button, Select, Checkbox, SimpleGrid, Stack, Group, Text } from "@mantine/core";
import { IconHeadphones } from "@tabler/icons-react";
import "./FilterModal.css";

function GroupModal(props) {
  const shortName = useSelector((state) => state.callPlayer.shortName);
  const backgroundAutoplay = useSelector((state) => state.callPlayer.backgroundAutoplay);
  const centerCall = useSelector((state) => state.callPlayer.centerCall);
  const { data: groupData, isSuccess } = useGetGroupsQuery(props.shortName);
  const { data: allSystems } = useGetSystemsQuery();
  const [selectedGroup, setSelectedGroup] = useState(false);
  const [groupOptions, setGroupOptions] = useState([]);
  const [localCenterCall, setLocalCenterCall] = useState(centerCall);
  const [localBackgroundAutoplay, setLocalBackgroundAutoplay] = useState(backgroundAutoplay);
  const dispatch = useDispatch()
  const onClose = props.onClose;
  let system = false;


  if (allSystems) {
    system = allSystems.systems.find((system) => system.shortName === shortName)
  }

  function handleDone(onClose) {
    dispatch(setCenterCall(localCenterCall));
    dispatch(setBackgroundAutoplay(localBackgroundAutoplay));
    if (selectedGroup && (selectedGroup!="all")) {
      dispatch(setGroupFilter(selectedGroup))
      
      //dispatch({type: types.SET_GROUP_FILTER, groupId: selectedGroup  })
      onClose(true);
    } else {
      onClose(false);
    }
  }


  useEffect(() => {
    if (isSuccess) {
      let temp = [{
        value: "all",
        label: "All Calls"
      }];
      for (const num in groupData) {
        const group = groupData[num];
        const obj = {
          value: group._id,
          label: group.groupName
        }
        temp.push(obj);
      }
      setGroupOptions(temp);
    }
  }, [groupData]);





  return (

    <Modal
      opened={!!props.open}
      onClose={() => handleDone(onClose)}
      size="md"
      title={<Text fw={700} fz="xl">{system && system.name}</Text>}
      closeButtonProps={{ "aria-label": "Close" }}
    >
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <div>
          {system && system.description}
        </div>
        <Stack gap="sm">
          <Text>Choose the type of calls you want to listen to</Text>
          <Select placeholder="All Calls" data={groupOptions} value={selectedGroup || null} onChange={(value) => setSelectedGroup(value || false)} aria-label="Type of calls" />
          <Checkbox label="Focus on call playing" checked={localCenterCall} onChange={(e) => setLocalCenterCall(e.currentTarget.checked)} />
          <Checkbox label="Background autoplay" checked={localBackgroundAutoplay} onChange={(e) => setLocalBackgroundAutoplay(e.currentTarget.checked)} />
        </Stack>
      </SimpleGrid>
      <Group justify="flex-end" mt="lg">
        <Button onClick={() => handleDone(onClose)} leftSection={<IconHeadphones size={16} aria-hidden />}>
          Listen
        </Button>
      </Group>
    </Modal>

  )
}

export default GroupModal;
