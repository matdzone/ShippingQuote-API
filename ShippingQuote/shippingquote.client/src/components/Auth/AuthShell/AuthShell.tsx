import type { ReactNode } from "react";

import Sidebar from "../../AppShell/Sidebar";

import styles from "./AuthShell.module.css";

interface Props {
  children: ReactNode;
}

function AuthShell({ children }: Props) {
  return (
    <div className={styles.shell}>
      <Sidebar showAccountActions={false} />

      <main className={styles.main}>
        <div className={styles.content}>
          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthShell;