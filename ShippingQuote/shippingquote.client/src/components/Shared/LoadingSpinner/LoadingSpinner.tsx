import styles from "./LoadingSpinner.module.css";

function LoadingSpinner() {
  return (
    <div className={styles.container}>
      <div
        className={styles.spinner}
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}

export default LoadingSpinner;