import React, { useEffect,  useState } from "react";
import {
  Paper,
  Stack,
  SimpleGrid,
  Group,
  Divider,
  TextInput,
  Textarea,
  Checkbox,
  Radio,
  Select,
  Button,
  Alert,
  List,
  Text,
} from "@mantine/core";
import { IconBolt, IconMapPinFilled } from "@tabler/icons-react";

// ----------------------------------------------------
const SystemForm = (props) => {




  const [checkInputMessages, setCheckInputMessage] = useState([]);
  const [name, setName] = useState("");
  const [shortName, setShortName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [showStatus, setShowStatus] = useState(false);
  const [systemType, setSystemType] = useState("state");
  const [systemState, setSystemState] = useState("");
  const [city, setCity] = useState("");
  const [county, setCounty] = useState("");
  const [country, setCountry] = useState("");
  const [showScreenName, setShowScreenName] = useState(false);
  const [allowContact, setAllowContact] = useState(true);
  const [ignoreUnknownTalkgroup, setIgnoreUnknownTalkgroup] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [shortNameError, setShortNameError] = useState(false);
  const [descriptionError, setDescriptionError] = useState(false);
  const [statusError, setStatusError] = useState(false);
  const [systemStateError, setSystemStateError] = useState(false);
  const [cityError, setCityError] = useState(false);
  const [countyError, setCountyError] = useState(false);
  const [countryError, setCountryError] = useState(false);
  const [isEditing] = useState(props.isEditing);

  useEffect(() => {
    if (props.isEditing && props.system) {
      var statusSet = (props.system.status && props.system.status.length > 0 ) ? true : false;
      setName(props.system.name);
      setShortName(props.system.shortName);
      setDescription(props.system.description);
      setStatus(props.system.status);
      setShowStatus(statusSet);
      setSystemType(props.system.systemType);
      setCity(props.system.city);
      setSystemState(props.system.state)
      setCounty(props.system.county);
      setCountry(props.system.country);
      setShowScreenName(props.system.showScreenName);
      setAllowContact(props.system.allowContact);
      setIgnoreUnknownTalkgroup(props.system.ignoreUnknownTalkgroup);
    }
  }, [props.system, props.isEditing]);


  const checkInputs = () => {
    let error = false;
    var messages = [];

    if (name === "") {
      setNameError(true);
      messages.push("System Name is required");
      error = true;
    } else {
      setNameError(false);
    }

    if (shortName.length < 4 || shortName.length > 10) {
      setShortNameError(true)
      messages.push(
        "Short Name for the system has to be 4-10 characters"
      );
      error = true;
    } else {
      setShortNameError(false);
    }

    if (description === "") {
      setDescriptionError(true);
      messages.push("System description is required");
      error = true;
    } else {
      setDescriptionError(false);
    }

    if (showStatus && status.length < 4) {
      setStatusError(true);
      messages.push("If showing a status message it must be at least 4 characters");
      error = true;
    } else {
      setStatusError(false);
    }

    if (
      systemType === "state" ||
      systemType === "city" ||
      systemType === "county"
    ) {
      if (systemState === "") {
        setSystemStateError(true);
        messages.push("Select a state");
        error = true;
      } else {
        setSystemStateError(false);
      }
    }

    if (systemType === "city") {
      if (city === "") {
        setCityError(true);
        messages.push("Enter a city");
        error = true;
      } else {
        setCityError(false);
      }
    }

    if (systemType === "county") {
      if (county === "") {
        setCountyError(true)
        messages.push("Enter a county");
        error = true;
      } else {
        setCountyError(false);
      }
    }

    if (systemType === "international") {
      if (country === "") {
        setCountryError(true);
        messages.push("Enter a country");
        error = true;
      } else {
        setCountryError(false);
      }
    }

    setCheckInputMessage(messages);
    return error;
  }

  const handleShowStatusCheckboxChange = () => {
    if (showStatus) {
      setStatus("");
    }
    setShowStatus((current) => !current);
  }

  const handleAllowContactCheckboxChange = () => {
    setAllowContact((current) => !current);
  }

  const handleScreenNameCheckboxChange = () => {
    setShowScreenName((current) => !current);
  }

  const handleTalkgroupCheckboxChange = () => {
    setIgnoreUnknownTalkgroup((current) => !current);
  }
  const handleSubmit = (event) => {
    event.preventDefault();
    let inputError = checkInputs();

    if (!inputError) {
      const system = {
        name,
        shortName,
        description,
        status,
        systemType,
        city,
        state: systemState,
        county,
        country,
        showScreenName,
        allowContact,
        ignoreUnknownTalkgroup
      };
      props.onSubmit(system);
    }
  }


  var requestMessage = null;

  const stateOptions = [
    { value: "AL", label: "Alabama" },
    { value: "AK", label: "Alaska" },
    { value: "AZ", label: "Arizona" },
    { value: "AR", label: "Arkansas" },
    { value: "CA", label: "California" },
    { value: "CO", label: "Colorado" },
    { value: "CT", label: "Connecticut" },
    { value: "DE", label: "Delaware" },
    { value: "DC", label: "District Of Columbia" },
    { value: "FL", label: "Florida" },
    { value: "GA", label: "Georgia" },
    { value: "HI", label: "Hawaii" },
    { value: "ID", label: "Idaho" },
    { value: "IL", label: "Illinois" },
    { value: "IN", label: "Indiana" },
    { value: "IA", label: "Iowa" },
    { value: "KS", label: "Kansas" },
    { value: "KY", label: "Kentucky" },
    { value: "LA", label: "Louisiana" },
    { value: "ME", label: "Maine" },
    { value: "MD", label: "Maryland" },
    { value: "MA", label: "Massachusetts" },
    { value: "MI", label: "Michigan" },
    { value: "MN", label: "Minnesota" },
    { value: "MS", label: "Mississippi" },
    { value: "MO", label: "Missouri" },
    { value: "MT", label: "Montana" },
    { value: "NE", label: "Nebraska" },
    { value: "NV", label: "Nevada" },
    { value: "NH", label: "New Hampshire" },
    { value: "NJ", label: "New Jersey" },
    { value: "NM", label: "New Mexico" },
    { value: "NY", label: "New York" },
    { value: "NC", label: "North Carolina" },
    { value: "ND", label: "North Dakota" },
    { value: "OH", label: "Ohio" },
    { value: "OK", label: "Oklahoma" },
    { value: "OR", label: "Oregon" },
    { value: "PA", label: "Pennsylvania" },
    { value: "RI", label: "Rhode Island" },
    { value: "SC", label: "South Carolina" },
    { value: "SD", label: "South Dakota" },
    { value: "TN", label: "Tennessee" },
    { value: "TX", label: "Texas" },
    { value: "UT", label: "Utah" },
    { value: "VT", label: "Vermont" },
    { value: "VA", label: "Virginia" },
    { value: "WA", label: "Washington" },
    { value: "WV", label: "West Virginia" },
    { value: "WI", label: "Wisconsin" },
    { value: "WY", label: "Wyoming" }
  ];
  if (
    checkInputMessages.length ||
    props.requestMessage.length
  ) {
    requestMessage = (
      <Alert color="yellow" icon={<IconBolt />} title="Problems..." mt="md">
        <List size="md">
          {checkInputMessages.map((listValue) => (
            <List.Item key={listValue}>{listValue}</List.Item>
          ))}
          {props.requestMessage.length > 0 && (
            <List.Item key="req-mess">{props.requestMessage}</List.Item>
          )}
        </List>
      </Alert>
    );
  }
  const section = (label, icon) => (
    <Divider my="xs" labelPosition="center"
      label={<Group gap={4} fw={700} c="dark" tt="uppercase" fz="md">{icon}{label}</Group>} />
  );
  return (
    <div>
      <Paper component="form" withBorder shadow="sm" p="md" onSubmit={handleSubmit} noValidate>
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            <TextInput
              type="text"
              name="name"
              onChange={e => setName(e.target.value)}
              error={nameError}
              value={name}
              label="System name"
              placeholder="System Name..."
            />
            <TextInput
              type="text"
              name="shortName"
              onChange={e => setShortName(e.target.value)}
              error={shortNameError}
              value={shortName}
              disabled={isEditing}
              label="System Short Name (4-10 characters)"
              placeholder="Short Name..."
            />
          </SimpleGrid>
          <Stack gap="sm" my="xs">
            <Checkbox
              onChange={handleScreenNameCheckboxChange}
              checked={!!showScreenName}
              label="Display Screen Name in System Listing" />
            <Checkbox
              onChange={handleAllowContactCheckboxChange}
              checked={!!allowContact}
              label="Allow Users to Contact you via a Web Form. They will not get your email address unless you write them back." />
            <Checkbox
              onChange={handleTalkgroupCheckboxChange}
              checked={!!ignoreUnknownTalkgroup}
              label="Ignore Unknown Talkgroups" />
          </Stack>
          <Textarea
            label="Description"
            name="description"
            onChange={e => setDescription(e.target.value)}
            error={descriptionError}
            value={description}
            rows={2}
            placeholder="Description of system..."
          />
          {section("System Status")}
          <Checkbox
            onChange={handleShowStatusCheckboxChange}
            checked={!!showStatus}
            label="Show Status Message" />
          <Textarea
            label="Status Message"
            name="status"
            onChange={e => setStatus(e.target.value)}
            error={statusError}
            value={status || ""}
            disabled={!showStatus}
            rows={1}
            placeholder="System status..."
            description="Only needed if things are not working. Provide notification on maintenance or is you know if some channels are not available."
            inputWrapperOrder={["label", "input", "description", "error"]}
            styles={{ description: { fontSize: "var(--mantine-font-size-md)", color: "rgba(0,0,0,.87)", marginTop: 8 } }}
          />
          {section("Location", <IconMapPinFilled size={14} aria-hidden />)}
          <Radio.Group
            name="systemType"
            value={systemType}
            onChange={setSystemType}
            label="System Type"
            styles={{ root: { display: "flex", alignItems: "center", gap: 16 }, label: { marginBottom: 0 } }}
          >
            <Group gap="md">
              <Radio value="state" label="State" />
              <Radio value="county" label="County" />
              <Radio value="city" label="City" />
              <Radio value="international" label="International" />
            </Group>
          </Radio.Group>
          <SimpleGrid cols={{ base: 1, sm: systemType === "city" || systemType === "county" ? 2 : 1 }} spacing="md">
            {systemType === "city" && (
              <TextInput
                type="text"
                name="city"
                onChange={e => setCity(e.target.value)}
                error={cityError}
                value={city || ""}
                label="City"
                placeholder="City..."
              />
            )}
            {systemType === "county" && (
              <TextInput
                type="text"
                name="county"
                onChange={e => setCounty(e.target.value)}
                error={countyError}
                value={county || ""}
                label="County"
                placeholder="County..."
              />
            )}
            {systemType === "international" ? (
              <TextInput
                type="text"
                name="country"
                onChange={e => setCountry(e.target.value)}
                error={countryError}
                value={country || ""}
                label="Country"
                placeholder="Country..."
              />
            ) : (
              <Select
                name="state"
                onChange={(value) => setSystemState(value || "")}
                error={systemStateError}
                value={systemState || null}
                data={stateOptions}
                searchable
                label="State"
                placeholder="Select State..."
                nothingFoundMessage="No matching state"
                maxDropdownHeight={280}
              />
            )}
          </SimpleGrid>
          <Group justify="flex-end">
            <Button type="submit" size="md">
              {isEditing !== true ? "Create" : "Update"}
            </Button>
          </Group>
        </Stack>
      </Paper>
      {requestMessage}
    </div>
  );
}


export default SystemForm;
