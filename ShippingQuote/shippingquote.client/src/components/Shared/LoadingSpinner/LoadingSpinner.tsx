import { CircularProgress } from "@mui/material";
import styles from "./LoadingSpinner.module.css";

function LoadingSpinner() {
  return (
    <div className={styles.container}>
      <CircularProgress aria-label="Loading" />
    </div>
  );
}

export default LoadingSpinner;