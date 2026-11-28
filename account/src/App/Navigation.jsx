import { Paper, Group, Menu, UnstyledButton } from "@mantine/core";
import { IconCaretDownFilled } from "@tabler/icons-react";
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from "../features/user/userSlice";

const Navigation = (props) => {
  const dispatch = useDispatch();
  const { email, authenticated } = useSelector((state) => state.user);

  const logout = event => {
    event.preventDefault();
    dispatch(logoutUser({}));
  };

  var profileLink = process.env.REACT_APP_ACCOUNT_SERVER + "/profile";
  return (
    <Paper component="nav" withBorder shadow="xs" mb={30}>
      <Group gap={0} justify="space-between" wrap="nowrap">
        <div className="site-nav__item site-nav__brand">
          {process.env.REACT_APP_SITE_NAME}
        </div>
        {authenticated && (
          <Group gap={0} wrap="nowrap" style={{ minWidth: 0 }}>
            <a className="site-nav__item site-nav__link" href={process.env.REACT_APP_ADMIN_SERVER}>Manage your radio systems</a>
            <Menu position="bottom-end" shadow="md" width={160}>
              <Menu.Target>
                <UnstyledButton className="site-nav__item site-nav__link">
                  <span className="site-nav__email">{email}</span>
                  <IconCaretDownFilled size={12} style={{ flexShrink: 0 }} aria-hidden />
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item component="a" href={profileLink}>Profile</Menu.Item>
                <Menu.Item onClick={logout}>Logout</Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        )}
      </Group>
    </Paper>
  );
}


export default Navigation;
