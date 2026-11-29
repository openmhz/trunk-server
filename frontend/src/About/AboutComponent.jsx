import React from "react";
import { Link } from 'react-router-dom'
import { Divider, Title, Group, Stack } from "@mantine/core";
import { IconBrandGithub, IconHelp, IconBike } from "@tabler/icons-react";
import { TextContainer } from "@openmhz/shared/ui";
import { TopMenu, HomeItem } from "../Common/NavBar";

const sectionDivider = (content) => (
  <Divider labelPosition="center" label={content} pt="4em" pb="2em" styles={{ label: { margin: 0 } }} className="about-divider" />
);

// One question in the FAQ: a question mark, the question and its answer.
const FaqItem = ({ question, children }) => (
  <Group wrap="nowrap" align="flex-start" gap={8}>
    <IconHelp size={16} style={{ flexShrink: 0, marginTop: 4 }} aria-hidden />
    <div style={{ minWidth: 0 }}>
      <Title order={2} className="header" fw={400} fz={24}>{question}</Title>
      <div className="faq-answer">{children}</div>
    </div>
  </Group>
);

const AboutComponent = () => {


  return (
    <div>
      <TopMenu>
        <HomeItem />
        <Link to="/events" className="top-menu__item">Events</Link>
        <Link to="/systems" className="top-menu__item">Listen</Link>
        <Link to="/terms" className="top-menu__item">Terms of Service</Link>
      </TopMenu>
      <TextContainer className="prose">
        {sectionDivider(<Title order={1} className="header" fw={400}>About</Title>)}

        <p>I wrote <a href="https://github.com/TrunkRecorder/trunk-recorder">Trunk Recorder</a> because I was curious
          about what my local fire station was up to and I put together the original version of OpenMHz because I
          figured other people might want to listen to the recordings too.</p>
        <p>The latest version of this site makes it easy for other people running Trunk Recorder to share their recordings.
          I am hoping that making it easier to listen to what our local fire, police and EMS have to go through everyday will
          lead to a greater appreciation for all the work they do, which goes largely unseen.</p>

        <p>The audio from each system is archived for 30 days, so you can go back and listen to events you may have missed.</p>
        <p> - Luke  </p>

        {sectionDivider(<Title order={2} className="header" fw={400}>100% Open Source</Title>)}
        <p>Have changes you would like to suggest? Want to run your own server for your community? All of the code for OpenMHz is available as open source:</p>
        <p><a href="https://github.com/openmhz/trunk-server"><IconBrandGithub size={16} style={{ verticalAlign: "text-bottom", marginRight: 4 }} aria-hidden />Trunk Server</a></p>


        {sectionDivider(<Title order={2} className="header" fw={400}>FAQ</Title>)}
        <Stack gap={0}>
          <FaqItem question="Where do the different feeds come from">
            It is a team effort! There are contributors from around country and even internationally, that are running <a href="https://github.com/TrunkRecorder/trunk-recorder">Trunk Recorder</a> to capture local radio systems and sending the transmissions to OpenMHz.
          </FaqItem>
          <FaqItem question="My favorite System has disappeared">
            <p>
              Since all of the system feed are contributed by the community, there is not much I can do to bring it back. Your best bet is to reach out to the contributor to check on the status of the feed.
              Often times, the feed is just down for maintenance.</p>
            <p>You can send a Message to the contributor by:</p>
            <ul>
              <li>going to <Link to="/systems">Systems</Link></li>
              <li>finding that system</li>
              <li>and clicking on the Message button</li>
            </ul>

            <p>If the System doesn't come back, think about running your own Trunk Recorder and contributing the feed to OpenMHz!</p>
          </FaqItem>
          <FaqItem question="Can I use audio from OpenMHz">
            <p>Yes! You can use the audio from OpenMHz as long as you give credit to OpenMHz. You can't use the audio to misrepresent a situation or for any unlawful purpose.</p>
            <p><span style={{fontWeight: "bold"}}>BUT</span> - if lots of people are listening to the audio from your site, you should host the audio yourself and not use OpenMHz's infrastructure. Linking to the OpenMHz website is acceptable, linking directly to the audio files is not.</p>
          </FaqItem>
          <FaqItem question="Can I use OpenMHz's API">
            <p>
              <span style={{fontWeight: "bold"}}>Please don't</span> - the API is designed solely to support the OpenMHz website frontend and iOS app. The infrastructure for OpenMHz has not been well designed, and unauthorized use may result in the whole thing crashing.
            </p>
            <p>
              Additionally, some API calls may place a significant load on the server, and preplanning is required to avoid this. In the future, I do want to create a public API that the community can use.
            </p>
          </FaqItem>
          <FaqItem question="I have other questions">
            <p>
              Check out the <Link to="/terms">Terms of Service</Link>, there might be an answer there or send me an email at <a href="mailto:support@openmhz.com?Subject=OpenMHz" target="_top">support@openmhz.com</a>
            </p>
          </FaqItem>
        </Stack>

        {sectionDivider(<IconBike size={28} aria-hidden />)}
      </TextContainer>
    </div>
  );
}


export default AboutComponent;
