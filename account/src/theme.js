// Mantine theme for the account app, set up to look like the Semantic UI
// pages it replaced: Lato, a 14px body, Semantic's heading sizes, grey
// buttons unless a page asks for a colour, and bold field labels.
import { createTheme, rem, Button, InputWrapper } from "@mantine/core";

const lato = "Lato, 'Helvetica Neue', Arial, Helvetica, sans-serif";

export const theme = createTheme({
  fontFamily: lato,
  primaryColor: "blue",
  fontSizes: { xs: rem(12), sm: rem(13), md: rem(14), lg: rem(16), xl: rem(18) },
  lineHeights: { md: "1.4285" },
  defaultRadius: "sm",
  headings: {
    fontFamily: lato,
    fontWeight: "700",
    sizes: {
      h1: { fontSize: rem(28), lineHeight: "1.28" },
      h2: { fontSize: rem(24), lineHeight: "1.28" },
      h3: { fontSize: rem(18), lineHeight: "1.28" },
      h4: { fontSize: rem(15), lineHeight: "1.28" },
      h5: { fontSize: rem(14), lineHeight: "1.28" },
    },
  },
  components: {
    Button: Button.extend({ defaultProps: { color: "gray.3", autoContrast: true } }),
    InputWrapper: InputWrapper.extend({ styles: { label: { fontWeight: 700, marginBottom: rem(4) } } }),
  },
});
