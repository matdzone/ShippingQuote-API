import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

import styles from "./AppShell.module.css";

function AppShell() {
  return (
    <div className={styles.shell}>
      <Sidebar />

      <div className={styles.main}>
        <Navbar />

        <main className={styles.content}>
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default AppShell;