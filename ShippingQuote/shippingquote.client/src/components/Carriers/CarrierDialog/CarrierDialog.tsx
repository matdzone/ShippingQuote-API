import { useEffect } from "react";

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

import { Controller, useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { CarrierResponse } from "../../../dtos/CarrierResponse.types";

import { carrierSchema, type CarrierFormValues } from "./CarrierDialog.types";

interface Props {
  open: boolean;
  carrier: CarrierResponse | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: CarrierFormValues) => Promise<void>;
}

function CarrierDialog({ open, carrier, saving, onClose, onSubmit }: Props) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<CarrierFormValues>({
    resolver: zodResolver(carrierSchema),

    mode: "onChange",

    defaultValues: {
      name: "",
      code: "",
      description: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    if (carrier) {
      reset({
        name: carrier.name,
        code: carrier.code,
        description: carrier.description ?? "",
        isActive: carrier.isActive,
      });

      return;
    }

    reset({
      name: "",
      code: "",
      description: "",
      isActive: true,
    });
  }, [open, carrier, reset]);

  async function submit(values: CarrierFormValues) {
    await onSubmit({
      ...values,

      name: values.name.trim(),
      code: values.code.trim(),
      description: values.description.trim(),
    });
  }

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth="sm"
    >
      <form onSubmit={handleSubmit(submit)} noValidate>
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
            fullWidth
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
            slotProps={{
              htmlInput: {
                maxLength: 100,
              },
            }}
          />

          <TextField
            label="Code"
            fullWidth
            error={Boolean(errors.code)}
            helperText={errors.code?.message}
            {...register("code")}
            slotProps={{
              htmlInput: {
                maxLength: 20,
              },
            }}
          />

          <TextField
            label="Description"
            multiline
            minRows={3}
            fullWidth
            error={Boolean(errors.description)}
            helperText={errors.description?.message}
            {...register("description")}
            slotProps={{
              htmlInput: {
                maxLength: 500,
              },
            }}
          />

          {carrier && (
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
            disabled={saving || !isValid}
          >
            {saving ? "Saving..." : carrier ? "Save changes" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default CarrierDialog;
