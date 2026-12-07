import { useState } from "react";

import {
  BadgeDollarSign,
  Boxes,
  LayoutDashboard,
  Menu,
  Truck,
  X,
} from "lucide-react";

import {
  Drawer,
  IconButton,
} from "@mui/material";

import { NavLink } from "react-router-dom";

import { ROUTES } from "../../../constants/routes";

import styles from "./Navbar.module.css";

const navigationItems = [
  {
    label: "Dashboard",
    route: ROUTES.dashboard,
    icon: LayoutDashboard,
  },
  {
    label: "Carriers",
    route: ROUTES.carriers,
    icon: Truck,
  },
  {
    label: "Services",
    route: ROUTES.deliveryServices,
    icon: Boxes,
  },
  {
    label: "Pricing",
    route: ROUTES.pricingRules,
    icon: BadgeDollarSign,
  },
];

function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <>
      <nav className={styles.navbar}>
        <div className={styles.navLinks}>
          {navigationItems.map(
            ({ label, route, icon: Icon }) => (
              <NavLink
                key={route}
                to={route}
                className={({ isActive }) =>
                  `${styles.navLink} ${
                    isActive ? styles.active : ""
                  }`
                }
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ),
          )}
        </div>

        <button
          type="button"
          className={styles.mobileMenuButton}
          aria-label="Open navigation menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={23} />
        </button>
      </nav>

      <Drawer
        anchor="top"
        open={mobileOpen}
        onClose={closeMobileMenu}
      >
        <div className={styles.mobileMenu}>
          <div className={styles.mobileMenuHeader}>
            <strong>Navigation</strong>

            <IconButton
              onClick={closeMobileMenu}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </IconButton>
          </div>

          <div className={styles.mobileLinks}>
            {navigationItems.map(
              ({ label, route, icon: Icon }) => (
                <NavLink
                  key={route}
                  to={route}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `${styles.mobileLink} ${
                      isActive
                        ? styles.mobileActive
                        : ""
                    }`
                  }
                >
                  <Icon size={19} />
                  {label}
                </NavLink>
              ),
            )}
          </div>
        </div>
      </Drawer>
    </>
  );
}

export default Navbar;