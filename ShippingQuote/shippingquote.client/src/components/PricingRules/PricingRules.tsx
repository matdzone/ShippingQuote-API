import { useEffect, useState } from "react";

import { Euro, Pencil, Plus, Trash2 } from "lucide-react";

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

import { queryKeys } from "../../constants/queryKeys";

import type { PricingRuleResponse } from "../../dtos/PricingRuleResponse.types";

import { useSnackbar } from "../../hooks/useSnackbar";

import { getCarrierId, getRole } from "../../utils/auth";

import { formatCurrency, formatDate } from "../../utils/formatters";

import {
  canManageCarrierResource,
  canManageShipping,
  isAdministrator,
} from "../../utils/permissions";

import ConfirmDeleteDialog from "../Shared/ConfirmDeleteDialog";
import ErrorScreen from "../Shared/ErrorScreen";
import LoadingSpinner from "../Shared/LoadingSpinner/LoadingSpinner";

import PricingRuleDialog from "./PricingRuleDialog";

import type { PricingRuleFormValues } from "./PricingRuleDialog/PricingRuleDialog.types";

import styles from "./PricingRules.module.css";

const PAGE_SIZE = 5;

type StatusFilter = "" | "active" | "inactive";

function PricingRules() {
  const queryClient = useQueryClient();

  const { addErrorSnack, addSuccessSnack } = useSnackbar();

  const [page, setPage] = useState(1);

  const [deliveryServiceId, setDeliveryServiceId] = useState<number | "">("");

  const [status, setStatus] = useState<StatusFilter>("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [editingRule, setEditingRule] = useState<PricingRuleResponse | null>(
    null,
  );

  const [deleteTarget, setDeleteTarget] = useState<PricingRuleResponse | null>(
    null,
  );

  const role = getRole();
  const userCarrierId = getCarrierId();

  const canManage = canManageShipping(role);

  const selectedDeliveryServiceId =
    deliveryServiceId === "" ? undefined : deliveryServiceId;

  const selectedIsActive = status === "" ? undefined : status === "active";

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: queryKeys.pricingRules.list(
      page,
      PAGE_SIZE,
      selectedDeliveryServiceId,
      selectedIsActive,
    ),

    queryFn: () =>
      getPricingRules(
        page,
        PAGE_SIZE,
        selectedDeliveryServiceId,
        selectedIsActive,
      ),

    placeholderData: keepPreviousData,
  });

  const {
    data: servicesData,
    isError: servicesError,
    error: servicesQueryError,
  } = useQuery({
    queryKey: queryKeys.deliveryServices.lookup,

    queryFn: () => getDeliveryServices(1, 100, undefined, undefined),

    staleTime: 60_000,
  });

  const deliveryServices = servicesData?.items ?? [];

  const manageableDeliveryServices = isAdministrator(role)
    ? deliveryServices
    : deliveryServices.filter((service) => service.carrierId === userCarrierId);

  const canCreateRule =
    manageableDeliveryServices.length > 0 &&
    (isAdministrator(role) ||
      (role === "CarrierManager" && userCarrierId !== null));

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

  async function invalidatePricingData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.pricingRules.all,
      }),

      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard,
      }),
    ]);
  }

  function handleCloseDialog() {
    setDialogOpen(false);
    setEditingRule(null);
  }

  const createMutation = useMutation({
    mutationFn: (values: PricingRuleFormValues) =>
      createPricingRule({
        deliveryServiceId: values.deliveryServiceId,

        minWeightKg: values.minWeightKg,

        maxWeightKg: values.maxWeightKg,

        price: values.price,

        freeFromOrderValue: values.freeFromOrderValue,

        validFrom: values.validFrom,

        validTo: values.validTo,
      }),

    onSuccess: async () => {
      await invalidatePricingData();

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
      await invalidatePricingData();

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

  const deleteMutation = useMutation({
    mutationFn: deletePricingRule,

    onSuccess: async () => {
      const shouldGoBack =
        data !== undefined && data.items.length === 1 && page > 1;

      setDeleteTarget(null);

      if (shouldGoBack) {
        setPage((current) => Math.max(1, current - 1));
      }

      await invalidatePricingData();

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

  function getServiceName(serviceId: number) {
    return (
      deliveryServices.find((service) => service.id === serviceId)?.name ??
      `Service #${serviceId}`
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

  async function handleSave(values: PricingRuleFormValues): Promise<void> {
    if (editingRule) {
      await updateMutation.mutateAsync({
        id: editingRule.id,
        values,
      });

      return;
    }

    await createMutation.mutateAsync(values);
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget) {
      return;
    }

    await deleteMutation.mutateAsync(deleteTarget.id);
  }

  function handleServiceFilterChange(value: number | "") {
    setDeliveryServiceId(value);
    setPage(1);
  }

  function handleStatusChange(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  if (isPending) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return <ErrorScreen message="Unable to load pricing rules." />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Pricing rules</h1>

          <p>Configure weight-based shipping prices and validity periods.</p>
        </div>

        {canCreateRule && (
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
          onChange={(event) =>
            handleServiceFilterChange(event.target.value as number | "")
          }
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
          onChange={(event) =>
            handleStatusChange(event.target.value as StatusFilter)
          }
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
              data.items.map((rule) => {
                const service = deliveryServices.find(
                  (service) => service.id === rule.deliveryServiceId,
                );

                const canManageRule =
                  service !== undefined &&
                  canManageCarrierResource(
                    role,
                    userCarrierId,
                    service.carrierId,
                  );

                return (
                  <tr key={rule.id}>
                    <td>
                      <div className={styles.rule}>
                        <div className={styles.ruleIcon}>
                          <Euro size={18} />
                        </div>

                        <strong>
                          {getServiceName(rule.deliveryServiceId)}
                        </strong>
                      </div>
                    </td>

                    <td>
                      {rule.minWeightKg}–{rule.maxWeightKg} kg
                    </td>

                    <td>{formatCurrency(rule.price)}</td>

                    <td>
                      {rule.freeFromOrderValue == null
                        ? "—"
                        : formatCurrency(rule.freeFromOrderValue)}
                    </td>

                    <td>{formatDate(rule.validFrom)}</td>

                    <td>
                      {rule.validTo ? formatDate(rule.validTo) : "No expiry"}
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
                        {canManageRule && (
                          <>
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
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })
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
            deliveryServices={manageableDeliveryServices}
            saving={createMutation.isPending || updateMutation.isPending}
            onClose={handleCloseDialog}
            onSubmit={handleSave}
          />

          <ConfirmDeleteDialog
            open={deleteTarget !== null}
            title="Delete pricing rule?"
            description={
              deleteTarget
                ? `Are you sure you want to delete the pricing rule for ${getServiceName(
                    deleteTarget.deliveryServiceId,
                  )}? This action cannot be undone.`
                : ""
            }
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
