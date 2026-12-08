import type { ReactNode } from "react";

import shippingHero from "../../../assets/shipping-hero.svg";

import styles from "./AuthShell.module.css";

type AuthShellProps = {
  children: ReactNode;
};

function AuthShell({ children }: AuthShellProps) {
  return (
    <main className={styles.page}>
      <section className={styles.formSide}>{children}</section>

      <section className={styles.visualSide}>
        <div className={styles.visualContent}>
          <img
            src={shippingHero}
            alt="Parcel delivery illustration"
            className={styles.heroImage}
          />

          <div className={styles.visualText}>
            <h2>Shipping made simple</h2>

            <p>
              Compare carriers, delivery services and pricing rules in one
              place.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AuthShell;
