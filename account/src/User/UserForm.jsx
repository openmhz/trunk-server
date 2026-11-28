
import React, { useEffect, useState, } from "react";
import {
  Paper,
  SimpleGrid,
  Stack,
  Group,
  TextInput,
  PasswordInput,
  Button,
  Alert,
  List,
  LoadingOverlay,
} from "@mantine/core";
import { IconBolt } from "@tabler/icons-react";


// ----------------------------------------------------
const UserForm = (props) => {
  const [inputMessages, setInputMessages] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [screenName, setScreenName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstNameError, setFirstNameError] = useState(false);
  const [lastNameError, setLastNameError] = useState(false);
  const [screenNameError, setScreenNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);
  const [isEditing] = useState(props.isEditing);
  const [changed, setChanged] = useState(false);
  // server messages normally arrive as strings; ignore anything else
  const requestMessage = typeof props.requestMessage === "string" ? props.requestMessage : "";
  
  useEffect(() => {
    if (props.isEditing) {
      setFirstName(props.user.firstName);
      setLastName(props.user.lastName);
      setScreenName(props.user.screenName);
      setEmail(props.user.email);
      setLocation(props.user.location);
      setChanged(false);
    }
  }, [props.isEditing, props.user]);

  // These rules mirror the server's validateProfile / register checks.
  const checkInputs = () => {
    let error = false;
    let inputMessages = [];

    if (firstName.trim().length < 2) {
      setFirstNameError(true);
      inputMessages.push("First Name is required (at least 2 characters)");
      error = true;
    } else {
      setFirstNameError(false);
    }

    if (lastName.trim().length < 2) {
      setLastNameError(true);
      inputMessages.push("Last Name is required (at least 2 characters)");
      error = true;
    } else {
      setLastNameError(false);
    }

    if (!props.isEditing) {
      if (email.trim() === "") {
        setEmailError(true);
        inputMessages.push("Email is required");
        error = true;
      } else {
        setEmailError(false);
      }
    }

    if (location.trim().length < 2) {
      setLocationError(true);
      inputMessages.push("Location is required (at least 2 characters)");
      error = true;
    } else {
      setLocationError(false);
    }

    if (screenName.trim() === "") {
      setScreenNameError(true);
      inputMessages.push("Screen Name is required");
      error = true;
    } else {
      setScreenNameError(false);
    }

    if (props.isEditing) {
      setInputMessages(inputMessages);
      return error;
    }

    if (password === "") {
      setPasswordError(true);
      inputMessages.push("Password is required");
      error = true;
    } else if (password.length < 7) {
      setPasswordError(true);
      inputMessages.push("Password must be 7 characters or more");
      error = true;
    } else {
      setPasswordError(false);
    }

    if (password !== confirmPassword) {
      setConfirmPasswordError(true);
      inputMessages.push("The passwords did not match");
      error = true;
    } else {
      setConfirmPasswordError(false);
    }

    setInputMessages(inputMessages);
    return error;
  }


  const handleSubmit = (event) => {
    event.preventDefault();
    let inputError = checkInputs();

    if (!inputError) {
      const user ={ firstName, lastName, screenName, location, email, password };
      setChanged(false);
      props.onSubmit(user);
    }
  }


  let registerMessage = null;

  if (inputMessages.length > 0 || requestMessage.length > 0) {
    registerMessage = (
      <Alert color="yellow" icon={<IconBolt />} title="Problems..." mt="md">
        <List size="md">
          {inputMessages.map((listValue) => (
            <List.Item key={listValue}>{listValue}</List.Item>
          ))}
          {requestMessage.length > 0 &&
            <List.Item key="req-mess">{requestMessage}</List.Item>
          }
        </List>
      </Alert>
    );
  }

  return (
    <div>
      <Paper
        component="form"
        withBorder
        shadow="sm"
        p="md"
        pos="relative"
        onSubmit={handleSubmit}
        noValidate
      >
        <LoadingOverlay visible={!!props.isWaiting} loaderProps={{ children: "Updating Profile" }} />
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              type="text"
              name="firstName"
              autoComplete="given-name"
              onChange={e => {setFirstName(e.target.value); setChanged(true)}}
              error={firstNameError}
              value={firstName}
              label="First name"
              placeholder="First Name..."
            />
            <TextInput
              type="text"
              name="lastName"
              autoComplete="family-name"
              onChange={e => {setLastName(e.target.value); setChanged(true)}}
              error={lastNameError}
              value={lastName}
              label="Last name"
              placeholder="Last Name..."
            />
            <TextInput
              type="email"
              name="email"
              autoComplete="email"
              onChange={e => {setEmail(e.target.value); setChanged(true)}}
              error={emailError}
              value={email}
              disabled={isEditing}
              label="Email"
              placeholder="Email..."
            />
            <TextInput
              type="text"
              name="screenName"
              autoComplete="nickname"
              onChange={e => {setScreenName(e.target.value); setChanged(true)}}
              error={screenNameError}
              value={screenName}
              label="Screen Name"
              placeholder="Screen Name..."
              description="Shown on OpenMHz for each of your systems"
              inputWrapperOrder={["label", "input", "description", "error"]}
              styles={{ description: { fontStyle: "italic", fontSize: "var(--mantine-font-size-sm)", color: "rgba(0,0,0,.87)", marginTop: 4 } }}
            />
          </SimpleGrid>
          <TextInput
            type="text"
            name="location"
            onChange={e => {setLocation(e.target.value); setChanged(true)}}
            error={locationError}
            value={location}
            label="General Location"
            placeholder="City, State..."
          />
          {isEditing !== true && (
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              <PasswordInput
                name="password"
                autoComplete="new-password"
                onChange={e => {setPassword(e.target.value); setChanged(true)}}
                value={password}
                error={passwordError}
                label="Password"
                placeholder="Password..."
              />
              <PasswordInput
                name="confirmPassword"
                autoComplete="new-password"
                onChange={e => {setConfirmPassword(e.target.value); setChanged(true)}}
                value={confirmPassword}
                error={confirmPasswordError}
                label="Confirm Password"
                placeholder="Confirm Password..."
              />
            </SimpleGrid>
          )}
          <Group justify="flex-end">
            <Button type="submit" size="md" color="blue" disabled={!changed} className="fade-when-disabled">
              {isEditing !== true ? 'Register' : 'Update'}
            </Button>
          </Group>
        </Stack>
      </Paper>
      {registerMessage}
    </div>
  );
}


export default UserForm;
