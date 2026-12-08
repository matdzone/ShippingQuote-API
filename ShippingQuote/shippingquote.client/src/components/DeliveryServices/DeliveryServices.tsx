import { useEffect, useState } from "react";

import { Boxes, Euro, Pencil, Plus, Trash2 } from "lucide-react";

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
  createDeliveryService,
  deleteDeliveryService,
  getDeliveryServices,
  updateDeliveryService,
} from "../../api/deliveryServices";

import { getCarriers } from "../../api/carriers";

import { queryKeys } from "../../constants/queryKeys";

import type { DeliveryServiceResponse } from "../../dtos/DeliveryServiceResponse.types";
import type { DeliveryServiceType } from "../../enums/DeliveryServiceType";

import { useSnackbar } from "../../hooks/useSnackbar";

import { getCarrierId, getRole } from "../../utils/auth";

import {
  canManageCarrierResource,
  canManageShipping,
  isAdministrator,
} from "../../utils/permissions";

import ConfirmDeleteDialog from "../Shared/ConfirmDeleteDialog";
import ErrorScreen from "../Shared/ErrorScreen";
import LoadingSpinner from "../Shared/LoadingSpinner/LoadingSpinner";

import DeliveryServiceDialog from "./DeliveryServiceDialog";
import ServicePricingRulesDialog from "./ServicePricingRulesDialog";

import type { DeliveryServiceFormValues } from "./DeliveryServiceDialog/DeliveryServiceDialog.types";

import styles from "./DeliveryServices.module.css";

const PAGE_SIZE = 5;

function DeliveryServices() {
  const queryClient = useQueryClient();

  const { addErrorSnack, addSuccessSnack } = useSnackbar();

  const [page, setPage] = useState(1);

  const [carrierId, setCarrierId] = useState<number | "">("");

  const [type, setType] = useState<DeliveryServiceType | "">("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [editingService, setEditingService] =
    useState<DeliveryServiceResponse | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<DeliveryServiceResponse | null>(null);

  const [pricingRulesService, setPricingRulesService] =
    useState<DeliveryServiceResponse | null>(null);

  const role = getRole();
  const userCarrierId = getCarrierId();

  const canManage = canManageShipping(role);

  const canCreateService =
    isAdministrator(role) ||
    (role === "CarrierManager" && userCarrierId !== null);

  const selectedCarrierId = carrierId === "" ? undefined : carrierId;

  const selectedType = type === "" ? undefined : type;

  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: queryKeys.deliveryServices.list(
      page,
      PAGE_SIZE,
      selectedCarrierId,
      selectedType,
    ),

    queryFn: () =>
      getDeliveryServices(page, PAGE_SIZE, selectedCarrierId, selectedType),

    placeholderData: keepPreviousData,
  });

  const {
    data: carriersData,
    isError: carriersError,
    error: carriersQueryError,
  } = useQuery({
    queryKey: queryKeys.carriers.lookup,

    queryFn: () => getCarriers(1, 100, ""),

    staleTime: 60_000,
  });

  const carriers = carriersData?.items ?? [];

  const manageableCarriers = isAdministrator(role)
    ? carriers
    : carriers.filter((carrier) => carrier.id === userCarrierId);

  useEffect(() => {
    if (!isError) {
      return;
    }

    addErrorSnack(
      error instanceof Error
        ? error.message
        : "Unable to load delivery services.",
    );
  }, [isError, error, addErrorSnack]);

  useEffect(() => {
    if (!carriersError) {
      return;
    }

    addErrorSnack(
      carriersQueryError instanceof Error
        ? carriersQueryError.message
        : "Unable to load carriers.",
    );
  }, [carriersError, carriersQueryError, addErrorSnack]);

  async function invalidateDeliveryData() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: queryKeys.deliveryServices.all,
      }),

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
    setEditingService(null);
  }

  const createMutation = useMutation({
    mutationFn: createDeliveryService,

    onSuccess: async () => {
      await invalidateDeliveryData();

      addSuccessSnack("Delivery service created successfully.");

      handleCloseDialog();
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to create delivery service.",
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: number;
      values: DeliveryServiceFormValues;
    }) =>
      updateDeliveryService(id, {
        carrierId: values.carrierId,

        name: values.name,

        type: values.type,

        maxWeightKg: values.maxWeightKg,

        maxLengthCm: values.maxLengthCm,

        maxWidthCm: values.maxWidthCm,

        maxHeightCm: values.maxHeightCm,

        minDeliveryDays: values.minDeliveryDays,

        maxDeliveryDays: values.maxDeliveryDays,

        isActive: values.isActive,
      }),

    onSuccess: async () => {
      await invalidateDeliveryData();

      addSuccessSnack("Delivery service updated successfully.");

      handleCloseDialog();
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to update delivery service.",
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDeliveryService,

    onSuccess: async () => {
      const shouldGoBack =
        data !== undefined && data.items.length === 1 && page > 1;

      setDeleteTarget(null);

      if (shouldGoBack) {
        setPage((current) => Math.max(1, current - 1));
      }

      await invalidateDeliveryData();

      addSuccessSnack("Delivery service deleted successfully.");
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to delete delivery service.",
      );
    },
  });

  function getCarrierName(serviceCarrierId: number) {
    return (
      carriers.find((carrier) => carrier.id === serviceCarrierId)?.name ??
      `Carrier #${serviceCarrierId}`
    );
  }

  function formatServiceType(serviceType: DeliveryServiceType) {
    switch (serviceType) {
      case "ParcelLocker":
        return "Parcel locker";

      case "PickupPoint":
        return "Pickup point";

      case "Courier":
        return "Courier";

      default:
        return serviceType;
    }
  }

  function handleCreate() {
    setEditingService(null);
    setDialogOpen(true);
  }

  function handleEdit(service: DeliveryServiceResponse) {
    setEditingService(service);
    setDialogOpen(true);
  }

  async function handleSave(values: DeliveryServiceFormValues): Promise<void> {
    if (editingService) {
      await updateMutation.mutateAsync({
        id: editingService.id,
        values,
      });

      return;
    }

    await createMutation.mutateAsync({
      carrierId: values.carrierId,

      name: values.name,

      type: values.type,

      maxWeightKg: values.maxWeightKg,

      maxLengthCm: values.maxLengthCm,

      maxWidthCm: values.maxWidthCm,

      maxHeightCm: values.maxHeightCm,

      minDeliveryDays: values.minDeliveryDays,

      maxDeliveryDays: values.maxDeliveryDays,
    });
  }

  async function handleDelete(): Promise<void> {
    if (!deleteTarget) {
      return;
    }

    await deleteMutation.mutateAsync(deleteTarget.id);
  }

  function handleCarrierFilterChange(value: number | "") {
    setCarrierId(value);
    setPage(1);
  }

  function handleTypeFilterChange(value: DeliveryServiceType | "") {
    setType(value);
    setPage(1);
  }

  if (isPending) {
    return <LoadingSpinner />;
  }

  if (isError || !data) {
    return <ErrorScreen message="Unable to load delivery services." />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Delivery services</h1>

          <p>Manage shipping services offered by available carriers.</p>
        </div>

        {canCreateService && (
          <button
            type="button"
            className={styles.createButton}
            onClick={handleCreate}
          >
            <Plus size={18} />
            Add service
          </button>
        )}
      </div>

      <div className={styles.toolbar}>
        <Select
          size="small"
          displayEmpty
          value={carrierId}
          onChange={(event) =>
            handleCarrierFilterChange(event.target.value as number | "")
          }
          sx={{
            minWidth: 190,
            backgroundColor: "#ffffff",
          }}
        >
          <MenuItem value="">All carriers</MenuItem>

          {carriers.map((carrier) => (
            <MenuItem key={carrier.id} value={carrier.id}>
              {carrier.name}
            </MenuItem>
          ))}
        </Select>

        <Select
          size="small"
          displayEmpty
          value={type}
          onChange={(event) =>
            handleTypeFilterChange(
              event.target.value as DeliveryServiceType | "",
            )
          }
          sx={{
            minWidth: 190,
            backgroundColor: "#ffffff",
          }}
        >
          <MenuItem value="">All types</MenuItem>

          <MenuItem value="ParcelLocker">Parcel locker</MenuItem>

          <MenuItem value="Courier">Courier</MenuItem>

          <MenuItem value="PickupPoint">Pickup point</MenuItem>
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
              <th>Carrier</th>
              <th>Type</th>
              <th>Weight limit</th>
              <th>Dimensions</th>
              <th>Delivery</th>
              <th>Status</th>

              <th className={styles.actionsHeader}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {data.items.length > 0 ? (
              data.items.map((service) => {
                const canManageService = canManageCarrierResource(
                  role,
                  userCarrierId,
                  service.carrierId,
                );

                return (
                  <tr key={service.id}>
                    <td>
                      <div className={styles.service}>
                        <div className={styles.serviceIcon}>
                          <Boxes size={18} />
                        </div>

                        <strong>{service.name}</strong>
                      </div>
                    </td>

                    <td>{getCarrierName(service.carrierId)}</td>

                    <td>{formatServiceType(service.type)}</td>

                    <td>{service.maxWeightKg} kg</td>

                    <td>
                      {service.maxLengthCm} × {service.maxWidthCm} ×{" "}
                      {service.maxHeightCm} cm
                    </td>

                    <td>
                      {service.minDeliveryDays}–{service.maxDeliveryDays} days
                    </td>

                    <td>
                      <span
                        className={
                          service.isActive ? styles.active : styles.inactive
                        }
                      >
                        {service.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className={styles.actions}>
                      <Tooltip title="View pricing rules">
                        <IconButton
                          size="small"
                          onClick={() => setPricingRulesService(service)}
                        >
                          <Euro size={17} />
                        </IconButton>
                      </Tooltip>

                      {canManageService && (
                        <>
                          <Tooltip title="Edit service">
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(service)}
                            >
                              <Pencil size={17} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete service">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => setDeleteTarget(service)}
                            >
                              <Trash2 size={17} />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className={styles.emptyState}>
                  No delivery services found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span>{data.totalCount} services</span>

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

      <ServicePricingRulesDialog
        service={pricingRulesService}
        onClose={() => setPricingRulesService(null)}
      />

      {canManage && (
        <>
          <DeliveryServiceDialog
            open={dialogOpen}
            service={editingService}
            carriers={manageableCarriers}
            saving={createMutation.isPending || updateMutation.isPending}
            onClose={handleCloseDialog}
            onSubmit={handleSave}
          />

          <ConfirmDeleteDialog
            open={deleteTarget !== null}
            title="Delete delivery service?"
            description={
              deleteTarget
                ? `Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`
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

export default DeliveryServices;
