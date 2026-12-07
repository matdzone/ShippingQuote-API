import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

import type { DeliveryServiceResponse } from "../../../dtos/DeliveryServiceResponse.types";

interface Props {
  service: DeliveryServiceResponse | null;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

function DeleteDeliveryServiceDialog({
  service,
  deleting,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Dialog
      open={service !== null}
      onClose={deleting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Delete delivery service?</DialogTitle>

      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete <strong>{service?.name}</strong>? This
          action cannot be undone.
        </DialogContentText>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 2,
        }}
      >
        <Button onClick={onClose} disabled={deleting} color="inherit">
          Cancel
        </Button>

        <Button
          onClick={onConfirm}
          disabled={deleting}
          color="error"
          variant="contained"
        >
          {deleting ? "Deleting..." : "Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DeleteDeliveryServiceDialog;
