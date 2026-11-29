import { useSelector, useDispatch } from 'react-redux'
import { Link, useParams } from 'react-router-dom';
import React, { useState } from "react";
import { Alert, Button, Group, Modal, Stack, Table, Text, TextInput, Textarea, Title } from "@mantine/core";
import { IconTarget, IconX, IconCloudUpload, IconCheck, IconAlertTriangle } from "@tabler/icons-react";
import { Notice } from "@openmhz/shared/ui";
import { useAddNewEventMutation, useGetTalkgroupsQuery } from '../../features/api/apiSlice'
import { setPlaylist, addToPlaylist, removeFromPlaylist } from '../../features/callPlayer/callPlayerSlice';
import PlaylistItem from "./PlaylistItem"

function PlaylistBuilder(props) {
  const { shortName } = useParams();
  const { data: talkgroupsData, isSuccess: isTalkgroupsSuccess } = useGetTalkgroupsQuery(shortName);
  const [addNewEvent, { isLoading }] = useAddNewEventMutation()
  const { loading: callsLoading, data: callsData } = useSelector((state) => state.calls);
  const [open, setOpen] = React.useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [eventUrl, setEventUrl] = useState("");
  const [eventPath, setEventPath] = useState("");
  const [submitMessage, setSubmitMessage] = useState(false);
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const handleTitleChange = (e) => setTitle(e.currentTarget.value);
  const handleDescriptionChange = (e) => setDescription(e.currentTarget.value);
  const playlist = useSelector((state) => state.callPlayer.playlist);

  const dispatch = useDispatch();




  const onDragOver = (event) => {
    // It also receives a DragEvent.
    // Later, we'll read the position
    // of the item from event.currentTarget
    // and store the updated list state

    // We need to prevent the default behavior
    // of this event, in order for the onDrop
    // event to fire.
    // It may sound weird, but the default is
    // to cancel out the drop.

    event.preventDefault();
  }

  const removeItem = (call) => {
    dispatch(removeFromPlaylist(call))
  }

  const onDrop = (event) => {
    // Here, we will:
    // - update the rendered list
    // - and reset the DnD state
    var callId = event.dataTransfer.getData("call-id");
    console.log("Dropping: " + callId);
    dispatch(addToPlaylist(callsData.entities[callId]))
  }



  let listItems = "";

  listItems = playlist.map((call, index) => {
    let tgAlpha = call.talkgroupNum;
    if (talkgroupsData) {
      const talkgroup = talkgroupsData.talkgroups[call.talkgroupNum]
      if (talkgroup && talkgroup.alpha != " ") {
        tgAlpha = talkgroup.alpha;
      }
    }

    return (<PlaylistItem key={call._id} call={call} tgAlpha={tgAlpha} index={index} removeItem={removeItem} />)
  })

  const submitPlaylist = () => {
    setSubmitMessage(false);
    setOpen(true)
  }

  const handleSubmit = async () => {
    if ((title.length < 3) || (description.length < 3)) {
      setSubmitMessage("Please fill out the title and description with something useful");
    } else {
      setOpen(false);
      const callIds = playlist.map((call) => call._id)
      const event = {
        title,
        description,
        callIds
      }
      try {
        const returned = await addNewEvent(event).unwrap();
        console.log(returned);
        setEventUrl(new URL(returned.url, document.baseURI).href)
        setEventPath(returned.url);
        setSuccessModalOpen(true);
      } catch (error) {
        console.error(error)
        // you can handle errors here if you want to
      }

      setTitle("");
      setDescription("");
      dispatch(setPlaylist([]));
    }
  }

  let content = (<Stack align="center" gap={7} pt={42}><IconTarget size={54} stroke={2} aria-hidden /><Title order={3}>Drag Calls Here</Title></Stack>)
  if (playlist.length > 0) {
    content = (<Table className="playlist-table">
      <Table.Tbody>
        {listItems}
      </Table.Tbody>
    </Table>)
  }

  return (
    <>
      <Modal opened={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        size='md'
        title={<Text fw={700} fz="xl">Event Successfully Created</Text>}
        closeButtonProps={{ "aria-label": "Close" }}
      >
        <Stack gap="sm">
          <Text>Your Event is here: </Text>
          <Text><Link to={eventPath}>{eventUrl}</Link></Text>
        </Stack>
        <Group justify="flex-end" mt="lg">
          <Button
            color="green.7"
            rightSection={<IconCheck size={16} aria-hidden />}
            onClick={() => setSuccessModalOpen(false)}
          >
            Done
          </Button>
        </Group>
      </Modal>
      <Modal
        onClose={() => setOpen(false)}
        opened={open}
        size="xl"
        title={<Text fw={700} fz="xl">Submit an Event</Text>}
        closeButtonProps={{ "aria-label": "Close" }}
      >
        <Notice icon={IconAlertTriangle}>
          <Text>The Events feature is a work in progress! Things may break, change, or get deleted. Contact me with ideas or problems: support@openmhz.com</Text>
        </Notice>
        <Title order={3} mb="sm">Event</Title>
        <Stack gap="md">
          <TextInput
            name="title"
            value={title}
            label="Title"
            onChange={handleTitleChange}
          />
          <Textarea
            name="description"
            value={description}
            label="Description"
            placeholder='Please describe the event'
            rows={6}
            onChange={handleDescriptionChange}
          />
        </Stack>
        {submitMessage && <Alert color="red" mt="md">{submitMessage}</Alert>}
        <Group justify="flex-end" mt="lg">
          <Button color='dark.7' onClick={() => setOpen(false)}>
            Nope
          </Button>
          <Button
            color="green.7"
            rightSection={<IconCheck size={16} aria-hidden />}
            onClick={handleSubmit}
          >
            Submit
          </Button>
        </Group>
      </Modal>
      <div className="call-info-pane" onDragOver={onDragOver} onDrop={onDrop} style={{ overflowY: "auto", height: 300 }}>
        {content}
      </div>
      <div className="two-item-menu" style={{ marginTop: 14 }}>
        <button type="button" className="two-item-menu__item" name="clear" onClick={() => dispatch(setPlaylist([]))}><IconX size={15} stroke={3} aria-hidden />Clear</button>
        <button type="button" className="two-item-menu__item" data-active name="submit" onClick={submitPlaylist}><IconCloudUpload size={15} stroke={2.5} aria-hidden />Submit</button>
      </div>
    </>
  )
}

export default PlaylistBuilder;