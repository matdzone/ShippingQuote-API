import { useDeferredValue, useEffect, useState } from "react";

import { Pencil, Plus, Search, Trash2, Truck } from "lucide-react";

import { IconButton, Pagination, Tooltip } from "@mui/material";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createCarrier,
  deleteCarrier,
  getCarriers,
  updateCarrier,
} from "../../api/carriers";

import type { CarrierResponse } from "../../dtos/CarrierResponse.types";
import type { CarrierUpdateRequest } from "../../dtos/CarrierUpdateRequest.types";

import { useSnackbar } from "../../hooks/useSnackbar";
import { getRole } from "../../utils/auth";

import LoadingSpinner from "../Shared/LoadingSpinner/LoadingSpinner";
import CarrierDialog from "./CarrierDialog";
import DeleteCarrierDialog from "./DeleteCarrierDialog";

import styles from "./Carriers.module.css";

const PAGE_SIZE = 5;

function Carriers() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);

  const [editingCarrier, setEditingCarrier] = useState<CarrierResponse | null>(
    null,
  );

  const [deleteTarget, setDeleteTarget] = useState<CarrierResponse | null>(
    null,
  );

  const role = getRole();
  const canManage = role === "Administrator";

  const { addErrorSnack, addSuccessSnack } = useSnackbar();

  /*
   * Server data
   */
  const { data, isPending, isFetching, isError, error } = useQuery({
    queryKey: ["carriers", page, deferredSearch],

    queryFn: () => getCarriers(page, PAGE_SIZE, deferredSearch),

    placeholderData: keepPreviousData,
  });

  /*
   * Show API loading errors through our
   * existing snackbar system.
   */
  useEffect(() => {
    if (!isError) {
      return;
    }

    addErrorSnack(
      error instanceof Error ? error.message : "Unable to load carriers.",
    );
  }, [isError, error, addErrorSnack]);

  /*
   * Create
   */
  const createMutation = useMutation({
    mutationFn: createCarrier,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["carriers"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        }),
      ]);

      addSuccessSnack("Carrier created successfully.");

      handleCloseDialog();
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to create carrier.",
      );
    },
  });

  /*
   * Update
   */
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number;
      request: CarrierUpdateRequest;
    }) => updateCarrier(id, request),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["carriers"],
      });

      addSuccessSnack("Carrier updated successfully.");

      handleCloseDialog();
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to update carrier.",
      );
    },
  });

  /*
   * Delete
   */
  const deleteMutation = useMutation({
    mutationFn: deleteCarrier,

    onSuccess: async () => {
      const shouldGoBack =
        data !== undefined && data.items.length === 1 && page > 1;

      setDeleteTarget(null);

      if (shouldGoBack) {
        setPage((current) => Math.max(1, current - 1));
      }

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["carriers"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["dashboard"],
        }),
      ]);

      addSuccessSnack("Carrier deleted successfully.");
    },

    onError: (mutationError) => {
      addErrorSnack(
        mutationError instanceof Error
          ? mutationError.message
          : "Unable to delete carrier.",
      );
    },
  });

  function handleSearchChange(event: React.ChangeEvent<HTMLInputElement>) {
    setSearch(event.target.value);
    setPage(1);
  }

  function handleCreate() {
    setEditingCarrier(null);
    setDialogOpen(true);
  }

  function handleEdit(carrier: CarrierResponse) {
    setEditingCarrier(carrier);
    setDialogOpen(true);
  }

  function handleCloseDialog() {
    setDialogOpen(false);
    setEditingCarrier(null);
  }

  async function handleSave(values: {
    name: string;
    code: string;
    description: string;
    isActive: boolean;
  }): Promise<void> {
    if (editingCarrier) {
      await updateMutation.mutateAsync({
        id: editingCarrier.id,
        request: {
          name: values.name,
          code: values.code,
          description: values.description || undefined,
          isActive: values.isActive,
        },
      });

      return;
    }

    await createMutation.mutateAsync({
      name: values.name,
      code: values.code,
      description: values.description || undefined,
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
    return <p className="error-message">Unable to load carriers.</p>;
  }
  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Carriers</h1>

          <p>Manage delivery carriers available in ShippingQuote.</p>
        </div>

        {canManage && (
          <button
            type="button"
            className={styles.createButton}
            onClick={handleCreate}
          >
            <Plus size={18} />
            Add carrier
          </button>
        )}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} />

          <input
            type="search"
            placeholder="Search carriers..."
            value={search}
            onChange={handleSearchChange}
          />
        </div>

        {isFetching && <span className={styles.searching}>Updating...</span>}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Carrier</th>
              <th>Code</th>
              <th>Status</th>
              <th>Created</th>

              {canManage && <th className={styles.actionsHeader}>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {data.items.length > 0 ? (
              data.items.map((carrier) => (
                <tr key={carrier.id}>
                  <td>
                    <div className={styles.carrier}>
                      <div className={styles.carrierIcon}>
                        <Truck size={18} />
                      </div>

                      <div>
                        <strong>{carrier.name}</strong>

                        <span>{carrier.description || "No description"}</span>
                      </div>
                    </div>
                  </td>

                  <td>{carrier.code}</td>

                  <td>
                    <span
                      className={
                        carrier.isActive ? styles.active : styles.inactive
                      }
                    >
                      {carrier.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>{new Date(carrier.createdAt).toLocaleDateString()}</td>

                  {canManage && (
                    <td className={styles.actions}>
                      <Tooltip title="Edit carrier">
                        <IconButton
                          size="small"
                          onClick={() => handleEdit(carrier)}
                        >
                          <Pencil size={17} />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete carrier">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => setDeleteTarget(carrier)}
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
                <td colSpan={canManage ? 5 : 4} className={styles.emptyState}>
                  No carriers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span>{data.totalCount} carriers</span>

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
          <CarrierDialog
            open={dialogOpen}
            carrier={editingCarrier}
            saving={createMutation.isPending || updateMutation.isPending}
            onClose={handleCloseDialog}
            onSubmit={handleSave}
          />

          <DeleteCarrierDialog
            carrier={deleteTarget}
            deleting={deleteMutation.isPending}
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
}

export default Carriers;
