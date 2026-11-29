import React, { useState, useEffect } from "react";
import { setGroupFilter, setTalkgroupFilter, setAllFilter, setStarredFilter } from "../../features/callPlayer/callPlayerSlice";
import { useGetGroupsQuery, useGetTalkgroupsQuery } from '../../features/api/apiSlice'
import { useSelector, useDispatch } from 'react-redux'
import { Modal, Button, Tabs, Title, Text, Select, MultiSelect, Checkbox, Divider, Group } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import "./FilterModal.css";


function FilterModal(props) {
  const globalFilterStarred = useSelector((state) => state.callPlayer.filterStarred);
  const { data:groupsData, isSuccess:isGroupsSuccess } = useGetGroupsQuery(props.shortName);
  const { data:talkgroupsData, isSuccess:isTalkgroupsSuccess } = useGetTalkgroupsQuery(props.shortName);
  const [selectedTalkgroup, setSelectedTalkgroup] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(false);
  // start from the store so a starred filter that came from the URL isn't cleared by "Done"
  const [filterStarred, setFilterStarred] = useState(globalFilterStarred);
  useEffect(() => {
    setFilterStarred(globalFilterStarred);
  }, [globalFilterStarred, props.open]);
  const [activeTab, setActiveTab] = useState(0);
  const dispatch = useDispatch()

  const handleTabChange = (value) => setActiveTab(parseInt(value, 10));
  const handleGroupChange = (value) => setSelectedGroup(value || false);
  // the options' values are strings; the filter wants the talkgroup numbers
  const handleTalkgroupChange = (values) => setSelectedTalkgroup(values.map(Number));
  const toggleStarred = () => setFilterStarred(!filterStarred);
  const handleClose = () => props.onClose(false);
  const onClose = props.onClose;

  function handleDone(onClose) {
    switch (activeTab) {

      case 1:
        if (selectedGroup) {
          dispatch(setGroupFilter(selectedGroup));
          props.onClose(true);
        } else {
          props.onClose(false);
        }
        break;
      case 2:
        if (selectedTalkgroup) {
          dispatch(setTalkgroupFilter(selectedTalkgroup))
          props.onClose(true);
        } else {
          props.onClose(false);
        }
        break;
      default:
      case 0:
        dispatch(setAllFilter());
        props.onClose(true);
        break;
    }
    if (globalFilterStarred !== filterStarred) {
      dispatch(setStarredFilter(filterStarred));
    }

  }


  
  let talkgroupList = [];
  if (isTalkgroupsSuccess) {
    for (const num in talkgroupsData["talkgroups"]) {
      const talkgroup = talkgroupsData["talkgroups"][num];
      const obj = {
        value: String(talkgroup.num),
        label: talkgroup.description
      }
      talkgroupList.push(obj);
    }
  }

  let groupList = [];
  if (isGroupsSuccess) {
    for (const num in groupsData) {
      const group = groupsData[num]
      const obj = {
        value: group._id,
        label: group.groupName
      }
      groupList.push(obj);
    }
  }
  
  return (

    <Modal
      opened={!!props.open}
      onClose={handleClose}
      size="md"
      title={<Text fw={700} fz="xl">Select a Filter</Text>}
      closeButtonProps={{ "aria-label": "Close" }}
    >
      <Tabs value={String(activeTab)} onChange={handleTabChange}>
        <Tabs.List>
          <Tabs.Tab value="0">All</Tabs.Tab>
          <Tabs.Tab value="1">Groups</Tabs.Tab>
          <Tabs.Tab value="2">Talkgroups</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="0" pt="md" className="filter-modal__panel">
          <Title order={4} mb="xs">All Calls</Title>
          <Text>Display all of the calls.</Text>
        </Tabs.Panel>
        <Tabs.Panel value="1" pt="md" className="filter-modal__panel">
          <Select placeholder="Groups" searchable data={groupList} value={selectedGroup || null} onChange={handleGroupChange} aria-label="Groups" />
        </Tabs.Panel>
        <Tabs.Panel value="2" pt="md" className="filter-modal__panel">
          <MultiSelect placeholder="Talkgroups" searchable data={talkgroupList} value={selectedTalkgroup.map(String)} onChange={handleTalkgroupChange} aria-label="Talkgroups" />
        </Tabs.Panel>
      </Tabs>
      <Divider my="md" />
      <Checkbox label="Show only Starred calls" checked={filterStarred} name="filterStarred" onChange={toggleStarred} />
      <Group justify="flex-end" mt="lg">
        <Button onClick={() => handleDone(onClose)} leftSection={<IconCheck size={16} aria-hidden />}>
          Done
        </Button>
      </Group>
    </Modal>

  )
}

export default FilterModal;
