import {
  Home,
  LogOut,
  Package,
  UserCircle,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import { ROUTES } from "../../../constants/routes";
import { clearAuth } from "../../../utils/auth";

import styles from "./Sidebar.module.css";

interface Props {
  showAccountActions?: boolean;
}

function Sidebar({
  showAccountActions = true,
}: Props) {
  const navigate = useNavigate();

  function handleLogout() {
    clearAuth();
    navigate(ROUTES.login);
  }

  return (
    <aside
      className={`${styles.sidebar} ${
        !showAccountActions ? styles.authSidebar : ""
      }`}
    >
      <NavLink
        to={
          showAccountActions
            ? ROUTES.dashboard
            : ROUTES.login
        }
        className={styles.logo}
        aria-label="ShippingQuote"
        title="ShippingQuote"
      >
        <Package size={28} />
      </NavLink>

      {showAccountActions && (
        <div className={styles.account}>
          <button
            type="button"
            className={styles.profile}
            aria-label="Profile"
            title="Profile"
          >
            <UserCircle size={24} />
          </button>

          <button
            type="button"
            className={styles.home}
            onClick={() =>
              navigate(ROUTES.dashboard)
            }
            aria-label="Home"
            title="Home"
          >
            <Home size={22} />
          </button>

          <button
            type="button"
            className={styles.logout}
            onClick={handleLogout}
            aria-label="Log out"
            title="Log out"
          >
            <LogOut size={22} />
          </button>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;