// React pieces shared by the account and admin clients (and later the
// frontend), built on Mantine. They import @mantine/core, @tabler/icons-react
// and @fontsource/lato, which each app that uses them lists as its own
// dependencies; this package has none.
export { theme } from "./theme.js";
export { default as Notice } from "./Notice.jsx";
export { default as TextContainer } from "./TextContainer.jsx";
export { default as SiteNav } from "./SiteNav.jsx";
