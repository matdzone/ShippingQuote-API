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

import type {
  PricingRuleDialogProps,
  PricingRuleFormValues,
} from "./PricingRuleDialog.types";

function toDateInputValue(value: string | null) {
  if (!value) {
    return "";
  }

  return value.slice(0, 10);
}

function PricingRuleDialog({
  open,
  rule,
  deliveryServices,
  saving,
  onClose,
  onSubmit,
}: PricingRuleDialogProps) {
  const [deliveryServiceId, setDeliveryServiceId] = useState<number | "">("");

  const [minWeightKg, setMinWeightKg] = useState<number | "">("");

  const [maxWeightKg, setMaxWeightKg] = useState<number | "">("");

  const [price, setPrice] = useState<number | "">("");

  const [freeFromOrderValue, setFreeFromOrderValue] = useState<number | "">("");

  const [validFrom, setValidFrom] = useState("");
  const [validTo, setValidTo] = useState("");

  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (rule) {
      setDeliveryServiceId(rule.deliveryServiceId);
      setMinWeightKg(rule.minWeightKg);
      setMaxWeightKg(rule.maxWeightKg);
      setPrice(rule.price);

      setFreeFromOrderValue(rule.freeFromOrderValue ?? "");

      setValidFrom(toDateInputValue(rule.validFrom));

      setValidTo(toDateInputValue(rule.validTo));

      setIsActive(rule.isActive);

      return;
    }

    setDeliveryServiceId(deliveryServices[0]?.id ?? "");

    setMinWeightKg("");
    setMaxWeightKg("");
    setPrice("");
    setFreeFromOrderValue("");

    setValidFrom(new Date().toISOString().slice(0, 10));

    setValidTo("");
    setIsActive(true);
  }, [open, rule, deliveryServices]);

  const invalidWeightRange =
    minWeightKg !== "" && maxWeightKg !== "" && minWeightKg >= maxWeightKg;

  const invalidDateRange =
    validFrom !== "" && validTo !== "" && validFrom > validTo;

  const invalid =
    deliveryServiceId === "" ||
    minWeightKg === "" ||
    maxWeightKg === "" ||
    price === "" ||
    validFrom === "" ||
    minWeightKg < 0 ||
    maxWeightKg <= 0 ||
    price < 0 ||
    invalidWeightRange ||
    invalidDateRange;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (invalid) {
      return;
    }

    const values: PricingRuleFormValues = {
      deliveryServiceId,
      minWeightKg,
      maxWeightKg,
      price,

      freeFromOrderValue: freeFromOrderValue === "" ? null : freeFromOrderValue,

      validFrom,

      validTo: validTo === "" ? null : validTo,

      isActive,
    };

    await onSubmit(values);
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
          {rule ? "Edit pricing rule" : "Add pricing rule"}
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
            <InputLabel>Delivery service</InputLabel>

            <Select
              label="Delivery service"
              value={deliveryServiceId}
              onChange={(event) =>
                setDeliveryServiceId(Number(event.target.value))
              }
            >
              {deliveryServices.map((service) => (
                <MenuItem key={service.id} value={service.id}>
                  {service.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Minimum weight (kg)"
            type="number"
            value={minWeightKg}
            onChange={(event) =>
              setMinWeightKg(
                event.target.value === "" ? "" : Number(event.target.value),
              )
            }
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Maximum weight (kg)"
            type="number"
            value={maxWeightKg}
            onChange={(event) =>
              setMaxWeightKg(
                event.target.value === "" ? "" : Number(event.target.value),
              )
            }
            required
            fullWidth
            error={invalidWeightRange}
            helperText={
              invalidWeightRange
                ? "Maximum weight must be greater than minimum weight."
                : undefined
            }
            slotProps={{
              htmlInput: {
                min: 0.01,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Price (€)"
            type="number"
            value={price}
            onChange={(event) =>
              setPrice(
                event.target.value === "" ? "" : Number(event.target.value),
              )
            }
            required
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Free shipping from order value (€)"
            type="number"
            value={freeFromOrderValue}
            onChange={(event) =>
              setFreeFromOrderValue(
                event.target.value === "" ? "" : Number(event.target.value),
              )
            }
            fullWidth
            slotProps={{
              htmlInput: {
                min: 0,
                step: 0.01,
              },
            }}
          />

          <TextField
            label="Valid from"
            type="date"
            value={validFrom}
            onChange={(event) => setValidFrom(event.target.value)}
            required
            fullWidth
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          />

          <TextField
            label="Valid to"
            type="date"
            value={validTo}
            onChange={(event) => setValidTo(event.target.value)}
            fullWidth
            error={invalidDateRange}
            helperText={
              invalidDateRange
                ? "Valid to cannot be earlier than valid from."
                : undefined
            }
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          />

          {rule && (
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
          <Button color="inherit" onClick={onClose} disabled={saving}>
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={saving || invalid}
          >
            {saving ? "Saving..." : rule ? "Save changes" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default PricingRuleDialog;
