import { useEffect, useState } from "react";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
} from "@mui/material";

import type { CarrierResponse } from "../../../dtos/CarrierResponse.types";
import type { DeliveryServiceResponse } from "../../../dtos/DeliveryServiceResponse.types";
import type { DeliveryServiceType } from "../../../enums/DeliveryServiceType";

interface DeliveryServiceFormValues {
  carrierId: number;
  name: string;
  type: DeliveryServiceType;
  maxWeightKg: number;
  maxLengthCm: number;
  maxWidthCm: number;
  maxHeightCm: number;
  minDeliveryDays: number;
  maxDeliveryDays: number;
  isActive: boolean;
}

interface Props {
  open: boolean;
  service: DeliveryServiceResponse | null;
  carriers: CarrierResponse[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: DeliveryServiceFormValues) => Promise<void>;
}

function DeliveryServiceDialog({
  open,
  service,
  carriers,
  saving,
  onClose,
  onSubmit,
}: Props) {
  const [carrierId, setCarrierId] = useState<number | "">("");

  const [name, setName] = useState("");

  const [type, setType] = useState<DeliveryServiceType>("Courier");

  const [maxWeightKg, setMaxWeightKg] = useState(1);

  const [maxLengthCm, setMaxLengthCm] = useState(1);

  const [maxWidthCm, setMaxWidthCm] = useState(1);

  const [maxHeightCm, setMaxHeightCm] = useState(1);

  const [minDeliveryDays, setMinDeliveryDays] = useState(1);

  const [maxDeliveryDays, setMaxDeliveryDays] = useState(1);

  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (service) {
      setCarrierId(service.carrierId);
      setName(service.name);
      setType(service.type);

      setMaxWeightKg(service.maxWeightKg);
      setMaxLengthCm(service.maxLengthCm);
      setMaxWidthCm(service.maxWidthCm);
      setMaxHeightCm(service.maxHeightCm);

      setMinDeliveryDays(service.minDeliveryDays);

      setMaxDeliveryDays(service.maxDeliveryDays);

      setIsActive(service.isActive);

      return;
    }

    setCarrierId(carriers[0]?.id ?? "");
    setName("");
    setType("Courier");

    setMaxWeightKg(1);
    setMaxLengthCm(1);
    setMaxWidthCm(1);
    setMaxHeightCm(1);

    setMinDeliveryDays(1);
    setMaxDeliveryDays(1);

    setIsActive(true);
  }, [open, service, carriers]);

  const invalidDeliveryWindow = minDeliveryDays > maxDeliveryDays;

  const invalidDimensions =
    maxWeightKg <= 0 || maxLengthCm <= 0 || maxWidthCm <= 0 || maxHeightCm <= 0;

  const invalid =
    carrierId === "" ||
    !name.trim() ||
    invalidDeliveryWindow ||
    invalidDimensions;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (carrierId === "" || invalid) {
      return;
    }

    await onSubmit({
      carrierId,
      name: name.trim(),
      type,

      maxWeightKg,
      maxLengthCm,
      maxWidthCm,
      maxHeightCm,

      minDeliveryDays,
      maxDeliveryDays,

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
        <DialogTitle>
          {service ? "Edit delivery service" : "Add delivery service"}
        </DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            pt: "12px !important",
          }}
        >
          <FormControl fullWidth required>
            <InputLabel>Carrier</InputLabel>

            <Select
              label="Carrier"
              value={carrierId}
              onChange={(event) => setCarrierId(Number(event.target.value))}
            >
              {carriers.map((carrier) => (
                <MenuItem key={carrier.id} value={carrier.id}>
                  {carrier.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Service name"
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

          <FormControl fullWidth required>
            <InputLabel>Service type</InputLabel>

            <Select
              label="Service type"
              value={type}
              onChange={(event) =>
                setType(event.target.value as DeliveryServiceType)
              }
            >
              <MenuItem value="ParcelLocker">Parcel locker</MenuItem>

              <MenuItem value="Courier">Courier</MenuItem>

              <MenuItem value="PickupPoint">Pickup point</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Maximum weight (kg)"
            type="number"
            value={maxWeightKg}
            onChange={(event) => setMaxWeightKg(Number(event.target.value))}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0.01,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Maximum length (cm)"
            type="number"
            value={maxLengthCm}
            onChange={(event) => setMaxLengthCm(Number(event.target.value))}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0.01,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Maximum width (cm)"
            type="number"
            value={maxWidthCm}
            onChange={(event) => setMaxWidthCm(Number(event.target.value))}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0.01,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Maximum height (cm)"
            type="number"
            value={maxHeightCm}
            onChange={(event) => setMaxHeightCm(Number(event.target.value))}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0.01,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Minimum delivery days"
            type="number"
            value={minDeliveryDays}
            onChange={(event) => setMinDeliveryDays(Number(event.target.value))}
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 1,
                step: 1,
              },
            }}
          />

          <TextField
            label="Maximum delivery days"
            type="number"
            value={maxDeliveryDays}
            onChange={(event) => setMaxDeliveryDays(Number(event.target.value))}
            required
            fullWidth
            error={invalidDeliveryWindow}
            helperText={
              invalidDeliveryWindow
                ? "Maximum delivery days must be greater than or equal to minimum delivery days."
                : undefined
            }
            slotProps={{
              htmlInput: {
                min: 1,
                step: 1,
              },
            }}
          />

          {service && (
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

        <DialogActions
          sx={{
            px: 3,
            pb: 2,
          }}
        >
          <Button onClick={onClose} disabled={saving} color="inherit">
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={saving || invalid}
          >
            {saving ? "Saving..." : service ? "Save changes" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default DeliveryServiceDialog;
