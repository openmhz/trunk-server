import { Title, Text, Stack } from "@mantine/core";
import { TextContainer } from "@openmhz/shared/ui";

const About = () => {



    return (
      <TextContainer>
        <Stack gap="md">
        <Title order={2}>Share the Air</Title>
        <Text>{process.env.REACT_APP_SITE_NAME} makes it easy to share and archive recordings from <a href="https://github.com/TrunkRecorder/trunk-recorder">Trunk Recorder</a>.
                    Sharing access to these radio systems allows for other members of your community to follow local events.
                   Raising awareness of what our local fire, police and EMS have to go through everyday should
                      lead to greater appreciation for all the work they do that goes largely unseen.</Text>
        <Text>Each of the radio systems comes from different contributers around the country. The different
                      systems may come and go as new ones are added and taken down. {process.env.REACT_APP_SITE_NAME} only maintains the archive that
                      is available online.</Text>
        <Text> - Luke  <a href={`mailto:${process.env.REACT_APP_ADMIN_EMAIL}?Subject=${encodeURIComponent(process.env.REACT_APP_SITE_NAME || "")}`} target="_top">{process.env.REACT_APP_ADMIN_EMAIL}</a>  </Text>
        </Stack>
      </TextContainer>
    );

}

export default About;
