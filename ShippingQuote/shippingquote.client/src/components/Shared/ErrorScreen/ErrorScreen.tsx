import { TriangleAlert } from "lucide-react";

import styles from "./ErrorScreen.module.css";

interface Props {
  message?: string;
}

function ErrorScreen({
  message = "Something went wrong.",
}: Props) {
  return (
    <div className={styles.error}>
      <TriangleAlert size={28} />

      <h2>Unable to load data</h2>

      <p>{message}</p>
    </div>
  );
}

export default ErrorScreen;