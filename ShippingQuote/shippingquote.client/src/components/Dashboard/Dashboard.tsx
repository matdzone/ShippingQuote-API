import {
  BadgeDollarSign,
  CheckCircle,
  Package,
  Truck,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { getDashboard } from "../../api/dashboard";
import { getRole } from "../../utils/auth";

import LoadingSpinner from "../Shared/LoadingSpinner/LoadingSpinner";

import styles from "./Dashboard.module.css";

function Dashboard() {
  const role = getRole();
  const isAdministrator = role === "Administrator";

  const {
    data,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["dashboard"],
    queryFn: getDashboard,
    enabled: isAdministrator,
  });

  // Customer / other non-admin roles
  if (!isAdministrator) {
    return (
      <section className={styles.dashboard}>
        <div className={styles.heading}>
          <h1 className={styles.title}>
            Welcome back
          </h1>

          <p className={styles.subtitle}>
            Manage and explore your delivery options.
          </p>
        </div>

        <div className={styles.hero}>
          <div className={styles.icon}>
            <Package size={28} />
          </div>

          <div className={styles.heroContent}>
            <h2 className={styles.heroTitle}>
              ShippingQuote
            </h2>

            <p className={styles.heroText}>
              Browse carriers, delivery services and
              available pricing rules from one place.
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Administrator
  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return (
      <p className={styles.error}>
        Unable to load dashboard.
      </p>
    );
  }

  const cards = [
    {
      label: "Total carriers",
      value: data.totalCarriers,
      icon: Truck,
    },
    {
      label: "Active carriers",
      value: data.activeCarriers,
      icon: CheckCircle,
    },
    {
      label: "Delivery services",
      value: data.totalDeliveryServices,
      icon: Package,
    },
    {
      label: "Active services",
      value: data.activeDeliveryServices,
      icon: CheckCircle,
    },
    {
      label: "Pricing rules",
      value: data.totalPricingRules,
      icon: BadgeDollarSign,
    },
    {
      label: "Active pricing rules",
      value: data.activePricingRules,
      icon: CheckCircle,
    },
  ];

  return (
    <section className={styles.dashboard}>
      <div className={styles.heading}>
        <h1 className={styles.title}>
          Dashboard
        </h1>

        <p className={styles.subtitle}>
          Overview of your delivery platform.
        </p>
      </div>

      <div className={styles.grid}>
        {cards.map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className={styles.statCard}
          >
            <div className={styles.statIcon}>
              <Icon size={20} />
            </div>

            <div className={styles.statContent}>
              <span className={styles.statLabel}>
                {label}
              </span>

              <strong className={styles.statValue}>
                {value}
              </strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Dashboard;