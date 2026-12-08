import { useEffect } from "react";

import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
} from "@mui/material";

import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { DeliveryServiceResponse } from "../../../dtos/DeliveryServiceResponse.types";
import type { PricingRuleResponse } from "../../../dtos/PricingRuleResponse.types";

import {
  pricingRuleSchema,
  type PricingRuleFormValues,
} from "./PricingRuleDialog.types";

interface Props {
  open: boolean;
  rule: PricingRuleResponse | null;
  deliveryServices: DeliveryServiceResponse[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: PricingRuleFormValues) => Promise<void>;
}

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
}: Props) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<PricingRuleFormValues>({
    resolver: zodResolver(pricingRuleSchema),

    mode: "onChange",

    defaultValues: {
      deliveryServiceId: deliveryServices[0]?.id ?? 0,

      minWeightKg: 0,
      maxWeightKg: 1,

      price: 0,

      freeFromOrderValue: null,

      validFrom: new Date().toISOString().slice(0, 10),

      validTo: null,

      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    if (rule) {
      reset({
        deliveryServiceId: rule.deliveryServiceId,

        minWeightKg: rule.minWeightKg,

        maxWeightKg: rule.maxWeightKg,

        price: rule.price,

        freeFromOrderValue: rule.freeFromOrderValue,

        validFrom: toDateInputValue(rule.validFrom),

        validTo: rule.validTo ? toDateInputValue(rule.validTo) : null,

        isActive: rule.isActive,
      });

      return;
    }

    reset({
      deliveryServiceId: deliveryServices[0]?.id ?? 0,

      minWeightKg: 0,
      maxWeightKg: 1,

      price: 0,

      freeFromOrderValue: null,

      validFrom: new Date().toISOString().slice(0, 10),

      validTo: null,

      isActive: true,
    });
  }, [open, rule, deliveryServices, reset]);

  async function submit(values: PricingRuleFormValues) {
    await onSubmit(values);
  }

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit(submit)} noValidate>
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
          <Controller
            name="deliveryServiceId"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={Boolean(errors.deliveryServiceId)}>
                <InputLabel>Delivery service</InputLabel>

                <Select {...field} label="Delivery service">
                  {deliveryServices.map((service) => (
                    <MenuItem key={service.id} value={service.id}>
                      {service.name}
                    </MenuItem>
                  ))}
                </Select>

                {errors.deliveryServiceId && (
                  <FormHelperText>
                    {errors.deliveryServiceId.message}
                  </FormHelperText>
                )}
              </FormControl>
            )}
          />

          <TextField
            label="Minimum weight (kg)"
            type="number"
            fullWidth
            error={Boolean(errors.minWeightKg)}
            helperText={errors.minWeightKg?.message}
            {...register("minWeightKg", {
              valueAsNumber: true,
            })}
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
            fullWidth
            error={Boolean(errors.maxWeightKg)}
            helperText={errors.maxWeightKg?.message}
            {...register("maxWeightKg", {
              valueAsNumber: true,
            })}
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
            fullWidth
            error={Boolean(errors.price)}
            helperText={errors.price?.message}
            {...register("price", {
              valueAsNumber: true,
            })}
            slotProps={{
              htmlInput: {
                min: 0,
                step: 0.01,
              },
            }}
          />

          <Controller
            name="freeFromOrderValue"
            control={control}
            render={({ field }) => (
              <TextField
                label="Free shipping from order value (€)"
                type="number"
                fullWidth
                value={field.value ?? ""}
                onChange={(event) => {
                  const value = event.target.value;

                  field.onChange(value === "" ? null : Number(value));
                }}
                error={Boolean(errors.freeFromOrderValue)}
                helperText={errors.freeFromOrderValue?.message}
                slotProps={{
                  htmlInput: {
                    min: 0,
                    step: 0.01,
                  },
                }}
              />
            )}
          />

          <TextField
            label="Valid from"
            type="date"
            fullWidth
            error={Boolean(errors.validFrom)}
            helperText={errors.validFrom?.message}
            {...register("validFrom")}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
            }}
          />

          <Controller
            name="validTo"
            control={control}
            render={({ field }) => (
              <TextField
                label="Valid to"
                type="date"
                fullWidth
                value={field.value ?? ""}
                onChange={(event) =>
                  field.onChange(
                    event.target.value === "" ? null : event.target.value,
                  )
                }
                error={Boolean(errors.validTo)}
                helperText={errors.validTo?.message}
                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },
                }}
              />
            )}
          />

          {rule && (
            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(_, checked) => field.onChange(checked)}
                    />
                  }
                  label="Active"
                />
              )}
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
            disabled={saving || !isValid || deliveryServices.length === 0}
          >
            {saving ? "Saving..." : rule ? "Save changes" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default PricingRuleDialog;
