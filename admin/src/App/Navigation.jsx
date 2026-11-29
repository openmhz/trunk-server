import { Link } from "react-router-dom";
import { SiteNav } from "@openmhz/shared/ui";
import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from "../features/user/userSlice";

const Navigation = (props) => {
  const dispatch = useDispatch();
  const { email, admin } = useSelector((state) => state.user);

  const logout = event => {
    event.preventDefault();
    dispatch(logoutUser({}));
  };

  const link = "site-nav__item site-nav__link";
  return (
    <SiteNav
      email={email}
      profileHref={process.env.REACT_APP_ACCOUNT_SERVER + "/profile"}
      onLogout={logout}
    >
      {admin && <Link className={link} to="/active-users">Active Users</Link>}
      {admin && <Link className={link} to="/all-systems">All Systems</Link>}
      <Link className={link} to="/list-systems">Systems</Link>
      <Link className={link} to="/about">About</Link>
    </SiteNav>
  );
}


export default Navigation;
