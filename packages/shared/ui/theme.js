// Mantine theme for the React clients, set up to look like the Semantic UI
// pages they replaced: Lato, a 14px body, Semantic's heading sizes, its
// 1127px page width and bold field labels. Buttons are blue (the primary
// colour) so they look clickable.
import { createTheme, rem, Alert, Code, Container, InputWrapper } from "@mantine/core";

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
    // Semantic's page container; TextContainer is its narrow "text" one.
    Container: Container.extend({ defaultProps: { size: 1127 } }),
    InputWrapper: InputWrapper.extend({ styles: { label: { fontWeight: 700, marginBottom: rem(4) } } }),
    // Alert titles ("Problems...") as large and dark as Semantic's message headers.
    Alert: Alert.extend({ styles: { title: { fontSize: rem(16), color: "var(--mantine-color-text)" } } }),
    // Inline code at the size of the text around it.
    Code: Code.extend({ styles: { root: { fontSize: "0.95em" } } }),
  },
});
