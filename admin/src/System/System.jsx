import React, { useLayoutEffect, useRef, useState } from "react";
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import ListTalkgroups from "../Talkgroups/ListTalkgroups";
import MessageBox from "../Components/Message";
import GetStarted from "./GetStarted";
import SystemStatus from "./SystemStatus";
import { getErrorMessage } from "../Components/helpers";
import ListGroups from "../Group/ListGroups";
import GroupModal from "../Group/GroupModal";
import { useGetSystemsQuery, useGetTalkgroupsQuery, useGetGroupsQuery, useDeleteGroupMutation, useDeleteSystemMutation, useImportTalkgroupsMutation, useSaveGroupOrderMutation } from '../features/api/apiSlice'
import { Alert, Box, Button, Card, Code, Container, Divider, FileButton, Group, List, Stack, Tabs, Text, Title } from "@mantine/core";
import { IconDownload, IconUpload } from "@tabler/icons-react";
import { Notice, TextContainer } from "@openmhz/shared/ui";
import ConfirmModal from "../Components/ConfirmModal";

const System = () => {
  const { shortName } = useParams();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const justCreated = Boolean(routeLocation.state && routeLocation.state.justCreated);
  const [activeTab, setActiveTab] = useState(justCreated ? 1 : 0);
  const { data: systemsData, isSuccess: isSystemsSuccess } = useGetSystemsQuery();
  const { data: talkgroupsData, isSuccess: isTalkgroupsSuccess } = useGetTalkgroupsQuery(shortName);
  const { data: groupsData } = useGetGroupsQuery(shortName);
  const [deleteGroupAPI] = useDeleteGroupMutation();
  const [reorderGroupsAPI] = useSaveGroupOrderMutation();
  const [importTalkgroupsAPI, { error: importError, data: importResult, isLoading: isImporting }] = useImportTalkgroupsMutation();
  const [deleteSystemAPI ] = useDeleteSystemMutation();
  const [openSystemDeleteConfirm, setOpenSystemDeleteConfirm] = useState(false);
  const [openMessage, setOpenMessage] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [groupVisible, setGroupVisible] = useState(false);
  const [editGroupId, setEditGroupId] = useState(false);
  const [groupOrder, setGroupOrder] = useState([]);
  const resetUpload = useRef(null);


  const editGroup = (groupId) => {
    setEditGroupId(groupId)
    setGroupVisible((state) => !state)
  }

  const deleteGroup = async (groupId) => {
    for (const num in groupsData) {
      if (groupsData[num]._id === groupId) {
        await deleteGroupAPI(groupsData[num])
      }
    }
  }

  const reorderGroup = (oldIndex, newIndex) => {
    if ((newIndex < 0) || (newIndex > (groupOrder.length - 1))) {
      return
    }
    const moveOrder = groupOrder.slice();
    moveOrder.splice(newIndex, 0, moveOrder.splice(oldIndex, 1)[0]);
    setGroupOrder(moveOrder);
  }

  const handleGroupClose = () => {
    setEditGroupId(false)
    setGroupVisible(false)
  }

  const handleGroupToggle = () => {
    setEditGroupId(false)
    setGroupVisible((state) => !state)
  }

  const saveGroupOrder = async () => {
    await reorderGroupsAPI({ shortName: shortName, order: { groupOrder: JSON.stringify(groupOrder) } });
  }

  const handleUpload = async (file) => {
    // reset so choosing the same file again fires onChange
    if (resetUpload.current) resetUpload.current();
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file)
    await importTalkgroupsAPI({ shortName: shortName, file: formData });
  }



  const handleSystemDeleteConfirm = async () => {
    setOpenSystemDeleteConfirm(false);
    try {
      await deleteSystemAPI(shortName).unwrap();
      navigate("/list-systems")
    } catch (error) {
      const message = getErrorMessage(error);
      console.log(message);
      setRequestMessage(message);
      setOpenMessage(true);
    }

  };
  const handleSystemDeleteCancel = () => setOpenSystemDeleteConfirm(false);


  let system = false;
  if (isSystemsSuccess) {
    system = systemsData.systems.find(sys => sys.shortName === shortName);
  }

  useLayoutEffect(() => {
    if (groupsData) {
      let newOrder = [];
      groupsData.forEach(group => {

        newOrder.push(group._id);
      });
      setGroupOrder(newOrder);
    }
  }, [groupsData])
  var location = "";
  var groupRender = () => { };

  if (system) {
    if (isTalkgroupsSuccess && talkgroupsData.length) {
      groupRender = () => (
        <div>
          <Group gap="xs">
            <Button onClick={handleGroupToggle}>Create Group</Button>
            <Button variant="default" onClick={saveGroupOrder}>Save Order</Button>
          </Group>
          <ListGroups
            groups={groupsData}
            order={groupOrder}
            reorderGroup={reorderGroup}
            deleteGroup={deleteGroup}
            editGroup={editGroup}
          />
        </div>
      );
    } else {
      groupRender = () => (
        <TextContainer>
          <Notice icon={IconUpload} title="Import Talkgroups">
            <Text>Before you can create groups of Talkgroups, you need to import some talkgroups.</Text>
          </Notice>
        </TextContainer>
      );
    }


    switch (system.systemType) {
      case "state":
        location = system.state;
        break;
      default:
      case "city":
        location = system.city + ", " + system.state;
        break;
      case "county":
        location = system.county + ", " + system.state;
        break;
      case "international":
        location = system.country;
        break;
    }
  }

  const field = (title, children) => (
    <Card.Section withBorder inheritPadding py="md">
      <Title order={4} mb={4}>{title}</Title>
      {children}
    </Card.Section>
  );

  const panes = [
    {
      menuItem: "Overview",
      render: () => (
        <TextContainer>
          <Card withBorder shadow="xs" padding="md">
            {field("Location", <Text>{location}</Text>)}
            {field("Short Name", <Text>{system.shortName}</Text>)}
            {field("Status", <Box pt={4}><SystemStatus system={system} showLink /></Box>)}
            {field("Description", <Text>{system.description}</Text>)}
            {system.status && field("Status Message", <Text>{system.status}</Text>)}
            <Card.Section inheritPadding py="md">
              <Group justify="space-between">
                <Button
                  component={Link}
                  to={"/update-system/" + system.shortName}
                  disabled={!isSystemsSuccess}
                >
                  Update
                </Button>
                <Button
                  color="red.8"
                  onClick={() => setOpenSystemDeleteConfirm(true)}
                  disabled={!isSystemsSuccess}
                >
                  Delete
                </Button>
              </Group>
            </Card.Section>
          </Card>
        </TextContainer>
      )
    },
    {
      menuItem: justCreated ? "Get started" : "Config",
      render: () => <GetStarted system={system} isNew={justCreated} />
    },
    {
      menuItem: "Talkgroups",
      render: () => (
        <div>
          <TextContainer>
            <Stack gap="sm" fs="italic">
              <Text>
                The Talkgroup file is a .CSV file that has information about the different talkgroups on the system. Headers are required for the columns, and should be the first
                line of the file. The columns can be in any order, but the headers must match exactly.
              </Text>
              <Text>If you export the file from Excel, make sure to use "Comma Separated Values" and NOT "CSV UTF-8" for the File Format.</Text>
              <Text>
                An example header line is: <br />
                <Code fz="md">Decimal,Alpha Tag,Description</Code>
              </Text>
              <Text>There can be additional columns so you can use the same Talkgroup CSV file from Trunk Recorder.</Text>
            </Stack>
            <Text mt="md" mb="xs">The columns for the file are:</Text>
            <List type="ordered" spacing="xs">
              <List.Item>
                <Text fw={700}>Decimal</Text>
                <Text>The talkgroup number in decimal</Text>
              </List.Item>
              <List.Item>
                <Text fw={700}>Alpha Tag</Text>
                <Text>Up to 12 character description of the talkgroup</Text>
              </List.Item>
              <List.Item>
                <Text fw={700}>Description</Text>
                <Text>The full title for the talkgroup</Text>
              </List.Item>
            </List>
          </TextContainer>
          <Divider my="md" />
          <Group gap="xs">
            <FileButton onChange={handleUpload} resetRef={resetUpload} disabled={isImporting}>
              {(props) => (
                <Button {...props} leftSection={<IconUpload size={16} />} loading={isImporting}>
                  {isImporting ? "Importing..." : "Import Talkgroups"}
                </Button>
              )}
            </FileButton>
            <Button component="a" href={"/talkgroups/" + system.shortName + "/export"} variant="default" leftSection={<IconDownload size={16} />}>
              Export Talkgroups
            </Button>
          </Group>
          {importError && (
            <Alert color="red" mt="md">{getErrorMessage(importError)}</Alert>
          )}
          {importResult && !isImporting && (
            <Alert color="green" mt="md">
              Imported {importResult.imported} talkgroup{importResult.imported === 1 ? "" : "s"}
              {importResult.duplicates ? ` (${importResult.duplicates} duplicate${importResult.duplicates === 1 ? "" : "s"} skipped)` : ""}.
            </Alert>
          )}

          <ListTalkgroups talkgroups={talkgroupsData} />
        </div>
      )
    },
    {
      menuItem: "Groups",
      render: groupRender
    }
  ];

  return (
    <div>


      <GroupModal
        shortName={shortName}
        editGroupId={editGroupId}
        open={groupVisible}
        onClose={handleGroupClose}
      />

      {system &&
        <Container>
          <MessageBox
            open={openMessage}
            message={requestMessage}
            title="Delete Failed"
            onClose={() => setOpenMessage(false)}
          />
          <ConfirmModal
            open={openSystemDeleteConfirm}
            header="Are you sure you want to?"
            content={"Delete system - " + system.shortName}
            confirmColor="red.8"
            confirmButton="Delete"
            onCancel={handleSystemDeleteCancel}
            onConfirm={handleSystemDeleteConfirm}
          />
          <Title order={1} mb="md">{system.name}</Title>

          <Tabs value={String(activeTab)} onChange={(value) => setActiveTab(Number(value))} keepMounted={false}>
            <Tabs.List mb="md">
              {panes.map((pane, i) => (
                <Tabs.Tab key={i} value={String(i)} fz="md">{pane.menuItem}</Tabs.Tab>
              ))}
            </Tabs.List>
            {panes.map((pane, i) => (
              <Tabs.Panel key={i} value={String(i)}>{pane.render()}</Tabs.Panel>
            ))}
          </Tabs>
        </Container>
      }
    </div>
  );
}


export default System;
