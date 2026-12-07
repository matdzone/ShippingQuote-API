import {
  Alert,
  Snackbar,
  type SnackbarCloseReason,
} from "@mui/material";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";

import { SnackbarContext } from "../../hooks/useSnackbar";
import {
  SnackSeverity,
  type Snack,
} from "../../types/Snack.types";

import type { AppSnackbarProviderProps } from "./AppSnackbarProvider.types";

const AUTO_CLOSE_MS = 5000;

interface SnackItem {
  id: number;
  snack: Snack;
}

function AppSnackbarProvider({
  children,
}: AppSnackbarProviderProps) {
  const [snacks, setSnacks] = useState<SnackItem[]>([]);
  const nextSnackId = useRef(0);

  const addSnack = useCallback((snack: Snack) => {
    const id = nextSnackId.current++;

    setSnacks((current) => {
      const duplicate = current.some(
        (item) => item.snack.message === snack.message,
      );

      if (duplicate) {
        return current;
      }

      return [...current, { id, snack }];
    });
  }, []);

  const addErrorSnack = useCallback(
    (message: string) => {
      addSnack({
        message,
        severity: SnackSeverity.error,
        autoClose: true,
      });
    },
    [addSnack],
  );

  const addSuccessSnack = useCallback(
    (message: string) => {
      addSnack({
        message,
        severity: SnackSeverity.success,
        autoClose: true,
      });
    },
    [addSnack],
  );

  const handleClose = (
    _event: React.SyntheticEvent | Event | null,
    reason?: SnackbarCloseReason,
  ) => {
    if (reason === "clickaway") {
      return;
    }

    setSnacks((current) => current.slice(1));
  };

  const currentSnack = snacks[0] ?? null;

  let backgroundColor = "#ffffff";

  if (currentSnack !== null) {
    switch (currentSnack.snack.severity) {
      case SnackSeverity.error:
        backgroundColor = "#FDECEC";
        break;

      case SnackSeverity.success:
        backgroundColor = "#EAF7EE";
        break;

      case SnackSeverity.info:
        backgroundColor = "#EDF4FF";
        break;

      case SnackSeverity.warning:
        backgroundColor = "#FFF5E5";
        break;
    }
  }

  const contextValue = useMemo(
    () => ({
      addSnack,
      addErrorSnack,
      addSuccessSnack,
    }),
    [addSnack, addErrorSnack, addSuccessSnack],
  );

  return (
    <SnackbarContext.Provider value={contextValue}>
      {children}

      {currentSnack && (
        <Snackbar
          key={currentSnack.id}
          open
          onClose={handleClose}
          autoHideDuration={
            currentSnack.snack.autoClose
              ? AUTO_CLOSE_MS
              : null
          }
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "center",
          }}
        >
          <Alert
            severity={currentSnack.snack.severity}
            onClose={handleClose}
            variant="outlined"
            sx={{
              backgroundColor,
              minWidth: "320px",
              borderRadius: "10px",
              boxShadow: "0 6px 20px rgb(15 23 42 / 10%)",
            }}
          >
            {currentSnack.snack.message}
          </Alert>
        </Snackbar>
      )}
    </SnackbarContext.Provider>
  );
}

export default AppSnackbarProvider;