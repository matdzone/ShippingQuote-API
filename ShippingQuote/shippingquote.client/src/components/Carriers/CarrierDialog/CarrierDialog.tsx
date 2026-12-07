import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
  TextField,
} from "@mui/material";

import type { CarrierResponse } from "../../../dtos/CarrierResponse.types";

interface Props {
  open: boolean;
  carrier: CarrierResponse | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    code: string;
    description: string;
    isActive: boolean;
  }) => Promise<void>;
}

function CarrierDialog({ open, carrier, saving, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (carrier) {
      setName(carrier.name);
      setCode(carrier.code);
      setDescription(carrier.description ?? "");
      setIsActive(carrier.isActive);
    } else {
      setName("");
      setCode("");
      setDescription("");
      setIsActive(true);
    }
  }, [carrier, open]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    await onSubmit({
      name: name.trim(),
      code: code.trim(),
      description: description.trim(),
      isActive,
    });
  }

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle>{carrier ? "Edit carrier" : "Add carrier"}</DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            pt: "12px !important",
          }}
        >
          <TextField
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                maxLength: 100,
              },
            }}
          />

          <TextField
            label="Code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                maxLength: 20,
              },
            }}
          />

          <TextField
            label="Description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            multiline
            minRows={3}
            fullWidth
            slotProps={{
              htmlInput: {
                maxLength: 500,
              },
            }}
          />

          {carrier && (
            <FormControlLabel
              control={
                <Switch
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                />
              }
              label="Active"
            />
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={saving} color="inherit">
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={saving || !name.trim() || !code.trim()}
          >
            {saving ? "Saving..." : carrier ? "Save changes" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default CarrierDialog;
