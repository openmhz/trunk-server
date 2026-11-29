import { Container, rem } from "@mantine/core";

// A 700px column with 16px body text, like Semantic UI's <Container text>,
// which the single-column pages used. Inputs and labels keep their sizes.
const TextContainer = ({ style, ...props }) => (
  <Container size={700} style={{ "--mantine-font-size-md": rem(16), ...style }} {...props} />
);

export default TextContainer;
