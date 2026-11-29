import { useState } from "react";
import { useNavigate, useSearchParams, Link, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux'
import { loginUser } from "../features/user/userSlice";
import { goToNextLocation } from "./nextLocation";
import {
  Container,
  Title,
  Text,
  List,
  Grid,
  Paper,
  Stack,
  TextInput,
  PasswordInput,
  Button,
  Divider,
} from "@mantine/core";
import { Notice } from "@openmhz/shared/ui";
import { IconUser, IconLock, IconInfoCircle, IconLemon } from "@tabler/icons-react";


const Login = (props) => {
  const [loginMessage, setLoginMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  let [searchParams] = useSearchParams();
  const nextLocation = searchParams.get("nextLocation");
  const location = useLocation();
  const { pathname } = location;
  // set when we get sent back here, e.g. after declining the terms
  const notice = location.state && location.state.notice;
  const dispatch = useDispatch();

  const loginSubmit = async (event) => {
    event.preventDefault();
    const result = await dispatch(loginUser({ email, password })).unwrap();
    const user = result.user;
    if (result.success) {
      if ((pathname !== "/terms") && (!user || user.terms !== 1.1)) {
        // keep where they were headed so Terms can send them there afterwards
        navigate(nextLocation ? "/terms?nextLocation=" + encodeURIComponent(nextLocation) : "/terms");
      } else if (nextLocation) {
        goToNextLocation(nextLocation, navigate);
      } else {
        navigate("/");
      }
    } else {
      console.error(result);
      setLoginMessage(typeof result.message === "string" ? result.message : "Login failed. Please try again.");
      if (result.reason === "unconfirmed email") {
        // the userId and email were stored by the userSlice reducer
        navigate("/wait-confirm-email");
      }
    }
  }

  let loginMessageDisplay = null;

  if (notice && !loginMessage) {
    loginMessageDisplay = (
      <Notice icon={IconInfoCircle} mb={0}>
        <Text>{notice}</Text>
      </Notice>
    );
  }

  if (loginMessage) {
    loginMessageDisplay = (
      <Notice icon={IconLemon} title="Problems..." mb={0} role="alert">
        <Text>{loginMessage}</Text>
      </Notice>
    );
  }

  return (
    <Container size={1127}>
      <Title order={1} mb="xs">{process.env.REACT_APP_SITE_NAME}</Title>
      <Grid columns={16} gutter="xl">
        <Grid.Col span={{ base: 16, sm: 9 }}>
          <Stack gap="sm">
            <Title order={2} mb="sm">Let's get this started!</Title>
            <Title order={4}>
              {process.env.REACT_APP_SITE_NAME} makes it easy to share recordings from{" "}
              <a href="https://github.com/TrunkRecorder/trunk-recorder">
                Trunk Recorder
              </a>.
            </Title>
            <Text>
              Trunk Recorder makes it easy to record the radio systems
              used by your local police and fire department. Trunk Recorder
              is sort of like an awesome version of those Scanners from
              Radio Shack... 10-4!
            </Text>
            <Text>
              This site is a work in progress. I plan on adding more
              features over time, but right now it can:
            </Text>
            <List pl="md">
              <List.Item>30 day archive</List.Item>
              <List.Item>Filter by talkgroup</List.Item>
            </List>
            <Text>
              All of this goodness is free! In the future, I might offer
              paid accounts with additional features and a longer archive
              period, but I will always try to have a free version.
            </Text>
            <Text>
              - Luke{" "}
              <a
                href={`mailto:${process.env.REACT_APP_ADMIN_EMAIL}?Subject=${encodeURIComponent(process.env.REACT_APP_SITE_NAME || "")}`}
                target="_top"
              >
                {process.env.REACT_APP_ADMIN_EMAIL}
              </a>
            </Text>
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 16, sm: 6 }} offset={{ base: 0, sm: 1 }}>
          <Title order={3} mb="md">Need an account?</Title>
          <Button size="md" variant="outline" fullWidth onClick={() => navigate("/register")}>
            Register
          </Button>
          <Divider my={40} label="OR" labelPosition="center" styles={{ label: { fontSize: "var(--mantine-font-size-md)", fontWeight: 700, color: "rgba(0,0,0,.85)" } }} />
          <Title order={3} mb="md">Login</Title>
          <form onSubmit={loginSubmit}>
            <Paper withBorder shadow="xs" p="lg">
              <Stack gap="md">
                <TextInput
                  leftSection={<IconUser size={16} />}
                  type="text"
                  name="email"
                  autoComplete="username"
                  onChange={e => setEmail(e.target.value)}
                  value={email}
                  placeholder="E-mail address"
                  aria-label="E-mail address"
                />
                <PasswordInput
                  leftSection={<IconLock size={16} />}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                />
                <Button type="submit" size="md" fullWidth>
                  Login
                </Button>
                {loginMessageDisplay}
              </Stack>
            </Paper>
          </form>
          <Text ta="right" mt={40}>
            <Link to="/send-reset-password">Forgot Password</Link>
          </Text>
        </Grid.Col>
      </Grid>
    </Container>
  );
}


export default Login;
