import { Link } from 'react-router-dom'
import { Paper, Group } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";

// The white bar fixed to the top of the page, with thin rules between items.
export const TopMenu = ({ children }) => (
  <Paper component="nav" radius={0} shadow="xs" className="top-menu">
    <Group gap={0} wrap="nowrap" align="stretch">
      {children}
    </Group>
  </Paper>
);

export const HomeItem = () => (
  <Link to="/" className="top-menu__item"><IconArrowLeft size={14} aria-hidden /> Home</Link>
);

const NavBar = (props) => {
  return (
    <TopMenu>
      <HomeItem />
      <Link to="/systems" className="top-menu__item">Systems</Link>
      <Link to="/events" className="top-menu__item">Events</Link>
      <Link to="/about" className="top-menu__item">About</Link>
      <a href={`${process.env.REACT_APP_ACCOUNT_SERVER}/register`} className="top-menu__item">Contribute</a>
    </TopMenu>
  );
}

export default NavBar;
