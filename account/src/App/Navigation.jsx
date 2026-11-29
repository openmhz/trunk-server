import { SiteNav } from "@openmhz/shared/ui";
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from "../features/user/userSlice";

const Navigation = (props) => {
  const dispatch = useDispatch();
  const { email, authenticated } = useSelector((state) => state.user);

  const logout = event => {
    event.preventDefault();
    dispatch(logoutUser({}));
  };

  return (
    <SiteNav
      email={authenticated ? email : null}
      profileHref={process.env.REACT_APP_ACCOUNT_SERVER + "/profile"}
      onLogout={logout}
    >
      <a className="site-nav__item site-nav__link" href={process.env.REACT_APP_ADMIN_SERVER}>Manage your radio systems</a>
    </SiteNav>
  );
}


export default Navigation;
