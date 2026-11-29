import { Paper, Group, Menu, UnstyledButton } from "@mantine/core";
import { IconCaretDownFilled } from "@tabler/icons-react";

// The bar across the top of the account and admin sites: the site name on the
// left; on the right the app's own links (children) and, when signed in, the
// user's email with a Profile / Logout menu. Give links the classes
// "site-nav__item site-nav__link".
const SiteNav = ({ email, profileHref, onLogout, children }) => (
  <Paper component="nav" withBorder shadow="xs" mb={30}>
    <Group gap={0} justify="space-between" wrap="nowrap" align="stretch">
      <div className="site-nav__item site-nav__brand">
        {process.env.REACT_APP_SITE_NAME}
      </div>
      {email && (
        <Group gap={0} wrap="wrap" justify="flex-end" style={{ minWidth: 0 }}>
          {children}
          <Menu position="bottom-end" shadow="md" width={160}>
            <Menu.Target>
              <UnstyledButton className="site-nav__item site-nav__link">
                <span className="site-nav__email">{email}</span>
                <IconCaretDownFilled size={12} style={{ flexShrink: 0 }} aria-hidden />
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item component="a" href={profileHref}>Profile</Menu.Item>
              <Menu.Item onClick={onLogout}>Logout</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      )}
    </Group>
  </Paper>
);

export default SiteNav;
