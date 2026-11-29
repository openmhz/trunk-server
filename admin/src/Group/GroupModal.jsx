import React, { useEffect, useState, } from "react";
import { useGetTalkgroupsQuery, useGetGroupsQuery, useUpdateGroupMutation, useCreateGroupMutation} from '../features/api/apiSlice'

import { ActionIcon, Alert, Button, Group, Modal, Paper, ScrollArea, SimpleGrid, Stack, Table, Text, TextInput } from "@mantine/core";
import { IconCheck, IconPlus, IconX } from "@tabler/icons-react";
import { getErrorMessage } from "../Components/helpers";


// ----------------------------------------------------
const GroupModal = (props) => {

  const emptyGroup = {
    name: "",
    items: []
  }

  const [groupName, setGroupName] = useState("");
  const [group, setGroup] = useState(emptyGroup);
  const [talkgroupList, setTalkgroupList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  const { data: talkgroupsData} = useGetTalkgroupsQuery(props.shortName);
  const { data: groupsData} = useGetGroupsQuery(props.shortName);
  const [ updateGroup] = useUpdateGroupMutation();
  const [ createGroup] = useCreateGroupMutation();

  useEffect(() => {
    if (talkgroupsData && groupsData && props.editGroupId) {
    let editGroup = groupsData.find(
      group => group._id === props.editGroupId
    );
    let items = [];

    let talkgroups = talkgroupsData.slice(0); //copy
    for (var i = 0; i < editGroup.talkgroups.length; i++) {
      const talkgroupNum = editGroup.talkgroups[i];
      const index = talkgroups.findIndex(tg => tg.num === talkgroupNum);
      if (index >= 0) {
        const item = {
          num: talkgroups[index].num,
          description: talkgroups[index].description
        };
        items.push(item);
        talkgroups = talkgroups
          .slice(0, index)
          .concat(talkgroups.slice(index + 1));
      }
    }
    // we want to remove that are part of the Group from the list on the Left
    const group = { name: editGroup.groupName, items: items }
    setGroup(group);
    setTalkgroupList(talkgroups);
    setGroupName(editGroup.groupName);
    }
  },[groupsData,talkgroupsData, props.editGroupId]);


  useEffect(() => {
    if (!props.editGroupId && talkgroupsData) {
      setTalkgroupList([...talkgroupsData]);
    }
  },[talkgroupsData, props.editGroupId]);

  // Move a talkgroup from the group back into the list on the left, in number order.
  const removeTalkgroup = (event, index) => {
    const item = group.items[index];
    const talkgroups = talkgroupList.slice(0); // copy
    const at = talkgroups.findIndex(tg => item.num < tg.num);
    talkgroups.splice(at === -1 ? talkgroups.length : at, 0, item);
    setGroup({
      items: group.items
        .slice(0, index)
        .concat(group.items.slice(index + 1))
    });
    setTalkgroupList(talkgroups);
  }


  const addTalkgroup = (event, index) => {

  // Build a talkgroup item for the group based on the Index of the item from the list
    const item = {
      num: talkgroupList[index].num,
      description: talkgroupList[index].description
    };

    // Add item to the Group
    setGroup({ items: group.items.concat(item) })

    // remove the item from the list
    setTalkgroupList(talkgroupList.slice(0, index).concat(talkgroupList.slice(index + 1)));
  }

  const handleClose = () => {
    setGroupName("");
    setGroup(emptyGroup);
    setTalkgroupList([...talkgroupsData]);
    setErrorMessage("");
    props.onClose();
  }

  const handleSubmit = async () => {
    const talkgroupNums = group.items.map(a => a.num);

    if (props.editGroupId) {
      const data = {
        _id: props.editGroupId,
        shortName: props.shortName,
        groupName: groupName,
        talkgroups: JSON.stringify(talkgroupNums)
      };

      await submitGroup(updateGroup, data, true);
    } else {
      const data = {
        shortName: props.shortName,
        groupName: groupName,
        talkgroups: JSON.stringify(talkgroupNums)
      };

      await submitGroup(createGroup, data, false);
    }
  }

  // Keep the modal open and show the message if the server rejects the group.
  const submitGroup = async (mutation, data, isUpdate) => {
    setErrorMessage("");
    try {
      const result = await mutation(data).unwrap();
      if (result && result.success === false) {
        setErrorMessage(result.message || "The group could not be saved.");
        return;
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      return;
    }
    setGroupName("");
    setGroup(emptyGroup);
    setTalkgroupList([...talkgroupsData]);
    if (isUpdate) {
      props.onClose(true);
    } else {
      props.onClose();
    }
  }



    const saveLabel = props.editGroupId ? "Update" : "Save";
    return (
      <Modal
        opened={!!props.open}
        onClose={handleClose}
        size="xl"
        title={<Text fw={700} fz="lg">{props.editGroupId ? "Edit Group" : "Create Group"}</Text>}
      >
        {errorMessage && <Alert color="red" mb="md">{errorMessage}</Alert>}
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
          <div>
            <Text fw={700} mb="xs">Talkgroups</Text>
            <ScrollArea.Autosize mah="55vh" type="auto">
              <Table withTableBorder verticalSpacing="xs">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Number</Table.Th>
                    <Table.Th>Description</Table.Th>
                    <Table.Th />
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {talkgroupList &&
                    talkgroupList.map((talkgroup, i) => (
                      <Table.Tr key={talkgroup.num + "-" + i}>
                        <Table.Td>{talkgroup.num}</Table.Td>
                        <Table.Td>{talkgroup.description}</Table.Td>
                        <Table.Td w={40}>
                          <ActionIcon variant="subtle" color="dark" aria-label={"Add " + talkgroup.description} onClick={e => addTalkgroup(e, i)}>
                            <IconPlus size={18} stroke={2.25} />
                          </ActionIcon>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                </Table.Tbody>
              </Table>
            </ScrollArea.Autosize>
          </div>
          <Paper withBorder p="md" style={{ alignSelf: "start" }}>
            <Stack gap="sm">
              <TextInput
                name="groupName"
                label="Group name"
                onChange={e => setGroupName(e.target.value)}
                placeholder="Group Name"
                value={groupName}
              />
              {group.items.length === 0 ? (
                <Text c="dimmed">Add talkgroups from the list.</Text>
              ) : (
                <Stack gap={0}>
                  {group.items.map((talkgroup, i) => (
                    <Group key={"Group-" + talkgroup.num} gap="xs" wrap="nowrap" py={6}
                      style={{ borderTop: i ? "1px solid var(--mantine-color-gray-3)" : undefined }}>
                      <ActionIcon variant="subtle" color="dark" size="sm" aria-label={"Remove " + talkgroup.description} onClick={e => removeTalkgroup(e, i)}>
                        <IconX size={16} stroke={2.25} />
                      </ActionIcon>
                      <Text>{talkgroup.description}</Text>
                    </Group>
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>
        </SimpleGrid>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={handleClose}>Cancel</Button>
          <Button leftSection={<IconCheck size={16} />} onClick={handleSubmit}>{saveLabel}</Button>
        </Group>
      </Modal>
    );
  }

export default GroupModal;
