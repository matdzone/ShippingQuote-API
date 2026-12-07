import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";

import type { PricingRuleResponse } from "../../../dtos/PricingRuleResponse.types";

interface Props {
  rule: PricingRuleResponse | null;
  deleting: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

function DeletePricingRuleDialog({
  rule,
  deleting,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Dialog
      open={rule !== null}
      onClose={deleting ? undefined : onClose}
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle>Delete pricing rule?</DialogTitle>

      <DialogContent>
        <DialogContentText>
          Are you sure you want to delete this pricing rule for{" "}
          <strong>
            {rule?.minWeightKg}–{rule?.maxWeightKg} kg
          </strong>
          ? This action cannot be undone.
        </DialogContentText>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          pb: 2,
        }}
      >
        <Button color="inherit" onClick={onClose} disabled={deleting}>
          Cancel
        </Button>

        <Button
          color="error"
          variant="contained"
          onClick={onConfirm}
          disabled={deleting}
        >
          {deleting ? "Deleting..." : "Delete"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default DeletePricingRuleDialog;
