export type SnackbarContextValue = {
  addSnack: (snack: Snack) => void;
  addErrorSnack: (message: string) => void;
  addSuccessSnack: (message: string) => void;
};

export interface SnackAction {
  label: string;
  onClick: () => void;
}

export interface Snack {
  message: string;
  severity: SnackSeverity;
  autoClose?: boolean;
  action?: SnackAction;
}

export enum SnackSeverity {
  success = "success",
  info = "info",
  warning = "warning",
  error = "error",
}
