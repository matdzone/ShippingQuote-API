import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

import type { CarrierResponse } from "../../../dtos/CarrierResponse.types";

interface Props {
  carrier: CarrierResponse | null;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

function DeleteCarrierDialog({ carrier, deleting, onClose, onConfirm }: Props) {
  return (
    <Dialog
      open={carrier !== null}
      onClose={deleting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Delete carrier?</DialogTitle>

      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete <strong>{carrier?.name}</strong>? This
          action cannot be undone.
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={deleting} color="inherit">
          Cancel
        </Button>

        <Button
          onClick={onConfirm}
          disabled={deleting}
          variant="contained"
          color="error"
        >
          {deleting ? "Deleting..." : "Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DeleteCarrierDialog;
