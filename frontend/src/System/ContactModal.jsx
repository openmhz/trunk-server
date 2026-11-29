import {useState} from 'react';
import { Modal, Button, Group, Grid, List, TextInput, Textarea, Text } from "@mantine/core";
import { useContactSystemMutation } from '../features/api/apiSlice'

function ContactModal(props) {

  const [contactSystem, { isLoading }] = useContactSystemMutation()
  const {system, onClose} = props;
  const [email, setEmail] = useState(false);
  const [name, setName] = useState(false);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState(false);

  const handleSubmit = async () => {
    if ((!name || name.length < 3) || (!email || email.length < 3) || (!message || message.length < 3)) {
      setError("Please fill out your Name, Email and a Message with something useful");
    } else {

      const body = {
        name,
        email,
        message
      }
      try {
        const shortName = system.shortName;
        const returned = await contactSystem({body,shortName}).unwrap();
        console.log(returned);
        setName(false);
        setEmail(false);
        setMessage(false);
        onClose();
    } catch (submitError) {
        console.error(error)
        setError(submitError);
      // you can handle errors here if you want to
    }


    }
  }


  return (
    <Modal opened={!!props.open} onClose={onClose} size="xl" centered
      title={<Text component="span" fw={700} fz={20}>Contact Feed Contributer</Text>}>
      <Grid columns={16} gutter="xl">
        <Grid.Col span={{ base: 16, sm: 6 }}>
          <p>The radio systems on OpenMHz are contributed by people from around the world.</p> <p>Use this form to contact the contributer for the <span style={{fontWeight: "bold"}}>{system.name}</span> system regarding:</p>
          <List mb="md">
            <List.Item>Outages</List.Item>
            <List.Item>Audio quality</List.Item>
            <List.Item>Talkgroup updates</List.Item>
            <List.Item>Thanks & appreciation</List.Item>
          </List>
          <p>If you have general questions about OpenMHz send me an email, </p>
          <p> - Luke  <a href="mailto:support@openmhz.com?Subject=OpenMHz" target="_top">support@openmhz.com</a>  </p>
        </Grid.Col>
        <Grid.Col span={{ base: 16, sm: 10 }}>
          <form onSubmit={(e) => e.preventDefault()}>
            <Group grow align="flex-start" mb="md">
              <TextInput label="Name" placeholder="Name" onChange={e => setName(e.target.value)}/>
              <TextInput label="Email" placeholder="Email" onChange={e => setEmail(e.target.value)} />
            </Group>
            <Textarea label="Message" placeholder="Provide feedback to the Feed Contributer" minRows={6} autosize onChange={e => setMessage(e.target.value)} />
          </form>
        </Grid.Col>
      </Grid>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={(e) => onClose()}>Cancel</Button>
        <Button onClick={(e) => {handleSubmit(); e.stopPropagation();}}>Send</Button>
      </Group>
    </Modal>

  )

}

export default ContactModal;
