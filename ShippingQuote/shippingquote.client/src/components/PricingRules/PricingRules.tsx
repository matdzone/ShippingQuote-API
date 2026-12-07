import { useEffect, useState } from "react";

import { BadgeDollarSign, Pencil, Plus, Trash2 } from "lucide-react";

import {
  IconButton,
  MenuItem,
  Pagination,
  Select,
  Tooltip,
} from "@mui/material";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createPricingRule,
  deletePricingRule,
  getPricingRules,
  updatePricingRule,
} from "../../api/pricingRules";

import { getDeliveryServices } from "../../api/deliveryServices";

import type { PricingRuleResponse } from "../../dtos/PricingRuleResponse.types";

import { useSnackbar } from "../../hooks/useSnackbar";

import { getRole } from "../../utils/auth";

import LoadingSpinner from "../Shared/LoadingSpinner/LoadingSpinner";

import PricingRuleDialog from "./PricingRuleDialog";
import DeletePricingRuleDialog from "./DeletePricingRuleDialog";

import styles from "./PricingRules.module.css";

const PAGE_SIZE = 5;

import type { PricingRuleFormValues } from "./PricingRuleDialog/PricingRuleDialog.types";

function PricingRules() {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);

  const [deliveryServiceId, setDeliveryServiceId] = useState<number | "">("");

  const [status, setStatus] = useState<"" | "active" | "inactive">("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [editingRule, setEditingRule] = useState<PricingRuleResponse | null>(
    null,
  );

  const [deleteTarget, setDeleteTarget] = useState<PricingRuleResponse | null>(
    null,
  );

  const role = getRole();

  const canManage = role === "Administrator" || role === "CarrierManager";

  const { addErrorSnack, addSuccessSnack } = useSnackbar();


  const isActive = status === "" ? undefined : status === "active";


  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["pricing-rules", page, deliveryServiceId, status],

    queryFn: () =>
      getPricingRules(
        page,
        PAGE_SIZE,

        deliveryServiceId === "" ? undefined : deliveryServiceId,

        isActive,
      ),

    placeholderData: keepPreviousData,
  });

  const {
    data: servicesData,

    isError: servicesError,

    error: servicesQueryError,
  } = useQuery({
    queryKey: ["delivery-services", "pricing-rules"],

    queryFn: () => getDeliveryServices(1, 100, undefined, undefined),

    staleTime: 60_000,
  });

  const deliveryServices = servicesData?.items ?? [];

  useEffect(() => {
    if (!isError) {
      return;
    }

    addErrorSnack(
      error instanceof Error ? error.message : "Unable to load pricing rules.",
    );
  }, [isError, error, addErrorSnack]);

  useEffect(() => {
    if (!servicesError) {
      return;
    }

    addErrorSnack(
      servicesQueryError instanceof Error
        ? servicesQueryError.message
        : "Unable to load delivery services.",
    );
  }, [servicesError, servicesQueryError, addErrorSnack]);

  /*
   * Create
   */
  const createMutation = useMutation({
    mutationFn: createPricingRule,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["pricing-rules"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        }),
      ]);

      addSuccessSnack("Pricing rule created successfully.");

      handleCloseDialog();
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to create pricing rule.",
      );
    },
  });

  /*
   * Update
   */
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: number;
      values: PricingRuleFormValues;
    }) =>
      updatePricingRule(id, {
        deliveryServiceId: values.deliveryServiceId,

        minWeightKg: values.minWeightKg,

        maxWeightKg: values.maxWeightKg,

        price: values.price,

        freeFromOrderValue: values.freeFromOrderValue,

        validFrom: values.validFrom,

        validTo: values.validTo,

        isActive: values.isActive,
      }),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["pricing-rules"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        }),
      ]);

      addSuccessSnack("Pricing rule updated successfully.");

      handleCloseDialog();
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to update pricing rule.",
      );
    },
  });

  /*
   * Delete
   */
  const deleteMutation = useMutation({
    mutationFn: deletePricingRule,

    onSuccess: async () => {
      const shouldGoBack =
        data !== undefined && data.items.length === 1 && page > 1;

      setDeleteTarget(null);

      if (shouldGoBack) {
        setPage((current) => Math.max(1, current - 1));
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["pricing-rules"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        }),
      ]);

      addSuccessSnack("Pricing rule deleted successfully.");
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to delete pricing rule.",
      );
    },
  });

  function getServiceName(id: number) {
    return (
      deliveryServices.find((service) => service.id === id)?.name ??
      `Service #${id}`
    );
  }

  function handleCreate() {
    setEditingRule(null);
    setDialogOpen(true);
  }

  function handleEdit(rule: PricingRuleResponse) {
    setEditingRule(rule);
    setDialogOpen(true);
  }

  function handleCloseDialog() {
    setDialogOpen(false);
    setEditingRule(null);
  }

  async function handleSave(values: PricingRuleFormValues): Promise<void> {
    if (editingRule) {
      await updateMutation.mutateAsync({
        id: editingRule.id,
        values,
      });

      return;
    }

    await createMutation.mutateAsync({
      deliveryServiceId: values.deliveryServiceId,

      minWeightKg: values.minWeightKg,

      maxWeightKg: values.maxWeightKg,

      price: values.price,

      freeFromOrderValue: values.freeFromOrderValue,

      validFrom: values.validFrom,

      validTo: values.validTo,
    });
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget) {
      return;
    }

    await deleteMutation.mutateAsync(deleteTarget.id);
  }

  if (isPending) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return <p className="error-message">Unable to load pricing rules.</p>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Pricing rules</h1>

          <p>Configure weight-based shipping prices and validity periods.</p>
        </div>

        {canManage && (
          <button
            type="button"
            className={styles.createButton}
            onClick={handleCreate}
          >
            <Plus size={18} />
            Add pricing rule
          </button>
        )}
      </div>

      <div className={styles.toolbar}>
        <Select
          size="small"
          displayEmpty
          value={deliveryServiceId}
          onChange={(event) => {
            setDeliveryServiceId(event.target.value as number | "");

            setPage(1);
          }}
          sx={{
            minWidth: 220,
            backgroundColor: "#ffffff",
          }}
        >
          <MenuItem value="">All delivery services</MenuItem>

          {deliveryServices.map((service) => (
            <MenuItem key={service.id} value={service.id}>
              {service.name}
            </MenuItem>
          ))}
        </Select>

        <Select
          size="small"
          displayEmpty
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as "" | "active" | "inactive");

            setPage(1);
          }}
          sx={{
            minWidth: 150,
            backgroundColor: "#ffffff",
          }}
        >
          <MenuItem value="">All statuses</MenuItem>

          <MenuItem value="active">Active</MenuItem>

          <MenuItem value="inactive">Inactive</MenuItem>
        </Select>

        {isFetching && !isPending && (
          <span className={styles.updating}>Updating...</span>
        )}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Service</th>
              <th>Weight range</th>
              <th>Price</th>
              <th>Free shipping</th>
              <th>Valid from</th>
              <th>Valid to</th>
              <th>Status</th>

              {canManage && <th className={styles.actionsHeader}>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {data.items.length > 0 ? (
              data.items.map((rule) => (
                <tr key={rule.id}>
                  <td>
                    <div className={styles.rule}>
                      <div className={styles.ruleIcon}>
                        <BadgeDollarSign size={18} />
                      </div>

                      <strong>{getServiceName(rule.deliveryServiceId)}</strong>
                    </div>
                  </td>

                  <td>
                    {rule.minWeightKg}–{rule.maxWeightKg} kg
                  </td>

                  <td>€{rule.price.toFixed(2)}</td>

                  <td>
                    {rule.freeFromOrderValue == null
                      ? "—"
                      : `€${rule.freeFromOrderValue.toFixed(2)}`}
                  </td>

                  <td>
                    {new Date(rule.validFrom).toLocaleDateString("en-GB")}
                  </td>

                  <td>
                    {rule.validTo
                      ? new Date(rule.validTo).toLocaleDateString("en-GB")
                      : "No expiry"}
                  </td>

                  <td>
                    <span
                      className={
                        rule.isActive ? styles.active : styles.inactive
                      }
                    >
                      {rule.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  {canManage && (
                    <td className={styles.actions}>
                      <Tooltip title="Edit pricing rule">
                        <IconButton
                          size="small"
                          onClick={() => handleEdit(rule)}
                        >
                          <Pencil size={17} />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete pricing rule">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteTarget(rule)}
                        >
                          <Trash2 size={17} />
                        </IconButton>
                      </Tooltip>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={canManage ? 8 : 7} className={styles.emptyState}>
                  No pricing rules found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span>{data.totalCount} pricing rules</span>

        {data.totalPages > 1 && (
          <Pagination
            count={data.totalPages}
            page={page}
            onChange={(_, value) => setPage(value)}
            color="primary"
            size="small"
          />
        )}
      </div>

      {canManage && (
        <>
          <PricingRuleDialog
            open={dialogOpen}
            rule={editingRule}
            deliveryServices={deliveryServices}
            saving={createMutation.isPending || updateMutation.isPending}
            onClose={handleCloseDialog}
            onSubmit={handleSave}
          />

          <DeletePricingRuleDialog
            rule={deleteTarget}
            deleting={deleteMutation.isPending}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
}

export default PricingRules;
