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

import type { CarrierResponse } from "../../../dtos/CarrierResponse.types";
import type { DeliveryServiceResponse } from "../../../dtos/DeliveryServiceResponse.types";

import {
  deliveryServiceSchema,
  type DeliveryServiceFormValues,
} from "./DeliveryServiceDialog.types";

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
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<DeliveryServiceFormValues>({
    resolver: zodResolver(deliveryServiceSchema),

    mode: "onChange",

    defaultValues: {
      carrierId: carriers[0]?.id ?? 0,
      name: "",
      type: "Courier",

      maxWeightKg: 1,

      maxLengthCm: 1,
      maxWidthCm: 1,
      maxHeightCm: 1,

      minDeliveryDays: 1,
      maxDeliveryDays: 1,

      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    if (service) {
      reset({
        carrierId: service.carrierId,
        name: service.name,
        type: service.type,

        maxWeightKg: service.maxWeightKg,

        maxLengthCm: service.maxLengthCm,
        maxWidthCm: service.maxWidthCm,
        maxHeightCm: service.maxHeightCm,

        minDeliveryDays: service.minDeliveryDays,
        maxDeliveryDays: service.maxDeliveryDays,

        isActive: service.isActive,
      });

      return;
    }

    reset({
      carrierId: carriers[0]?.id ?? 0,
      name: "",
      type: "Courier",

      maxWeightKg: 1,

      maxLengthCm: 1,
      maxWidthCm: 1,
      maxHeightCm: 1,

      minDeliveryDays: 1,
      maxDeliveryDays: 1,

      isActive: true,
    });
  }, [open, service, carriers, reset]);

  async function submit(values: DeliveryServiceFormValues) {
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
          <Controller
            name="carrierId"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={Boolean(errors.carrierId)}>
                <InputLabel>Carrier</InputLabel>

                <Select {...field} label="Carrier">
                  {carriers.map((carrier) => (
                    <MenuItem key={carrier.id} value={carrier.id}>
                      {carrier.name}
                    </MenuItem>
                  ))}
                </Select>

                {errors.carrierId && (
                  <FormHelperText>{errors.carrierId.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />

          <TextField
            label="Service name"
            fullWidth
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />

          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={Boolean(errors.type)}>
                <InputLabel>Service type</InputLabel>

                <Select {...field} label="Service type">
                  <MenuItem value="ParcelLocker">Parcel locker</MenuItem>

                  <MenuItem value="Courier">Courier</MenuItem>

                  <MenuItem value="PickupPoint">Pickup point</MenuItem>
                </Select>

                {errors.type && (
                  <FormHelperText>{errors.type.message}</FormHelperText>
                )}
              </FormControl>
            )}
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
            label="Maximum length (cm)"
            type="number"
            fullWidth
            error={Boolean(errors.maxLengthCm)}
            helperText={errors.maxLengthCm?.message}
            {...register("maxLengthCm", {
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
            label="Maximum width (cm)"
            type="number"
            fullWidth
            error={Boolean(errors.maxWidthCm)}
            helperText={errors.maxWidthCm?.message}
            {...register("maxWidthCm", {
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
            label="Maximum height (cm)"
            type="number"
            fullWidth
            error={Boolean(errors.maxHeightCm)}
            helperText={errors.maxHeightCm?.message}
            {...register("maxHeightCm", {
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
            label="Minimum delivery days"
            type="number"
            fullWidth
            error={Boolean(errors.minDeliveryDays)}
            helperText={errors.minDeliveryDays?.message}
            {...register("minDeliveryDays", {
              valueAsNumber: true,
            })}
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
            fullWidth
            error={Boolean(errors.maxDeliveryDays)}
            helperText={errors.maxDeliveryDays?.message}
            {...register("maxDeliveryDays", {
              valueAsNumber: true,
            })}
            slotProps={{
              htmlInput: {
                min: 1,
                step: 1,
              },
            }}
          />

          {service && (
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
            disabled={saving || !isValid || carriers.length === 0}
          >
            {saving ? "Saving..." : service ? "Save changes" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default DeliveryServiceDialog;
