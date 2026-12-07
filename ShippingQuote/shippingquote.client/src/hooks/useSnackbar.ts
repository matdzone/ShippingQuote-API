import { createContext, useContext } from "react";
import type { SnackbarContextValue } from "../types/Snack.types";

export const SnackbarContext =
  createContext<SnackbarContextValue | null>(null);

export function useSnackbar() {
  const context = useContext(SnackbarContext);

  if (!context) {
    throw new Error(
      "useSnackbar must be used inside AppSnackbarProvider."
    );
  }

  return context;
}