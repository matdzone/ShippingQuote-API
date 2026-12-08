import { Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";

import { Euro, X } from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { getServicePricingRules } from "../../../api/pricingRules";

import { queryKeys } from "../../../constants/queryKeys";

import type { DeliveryServiceResponse } from "../../../dtos/DeliveryServiceResponse.types";

import { formatCurrency, formatDate } from "../../../utils/formatters";

import ErrorScreen from "../../Shared/ErrorScreen";
import LoadingSpinner from "../../Shared/LoadingSpinner/LoadingSpinner";

import styles from "./ServicePricingRulesDialog.module.css";

interface Props {
  service: DeliveryServiceResponse | null;
  onClose: () => void;
}

function ServicePricingRulesDialog({ service, onClose }: Props) {
  const { data, isPending, isError } = useQuery({
    queryKey: service
      ? queryKeys.pricingRules.byService(service.carrierId, service.id)
      : ["pricing-rules", "by-service", "closed"],

    queryFn: () => getServicePricingRules(service!.carrierId, service!.id),

    enabled: service !== null,
  });

  return (
    <Dialog
      open={service !== null}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      slotProps={{
        paper: {
          sx: {
            borderRadius: "12px",
          },
        },
      }}
    >
      <DialogTitle className={styles.title}>
        <div className={styles.titleContent}>
          <div className={styles.titleIcon}>
            <Euro size={20} />
          </div>

          <div>
            <h2>{service?.name ?? "Service"} pricing rules</h2>

            <p>Weight-based pricing configured for this delivery service.</p>
          </div>
        </div>

        <IconButton size="small" onClick={onClose} aria-label="Close">
          <X size={18} />
        </IconButton>
      </DialogTitle>

      <DialogContent className={styles.content}>
        {isPending && (
          <div className={styles.state}>
            <LoadingSpinner />
          </div>
        )}

        {isError && <ErrorScreen message="Unable to load pricing rules." />}

        {!isPending && !isError && data && data.length === 0 && (
          <div className={styles.empty}>
            <Euro size={28} />

            <strong>No pricing rules</strong>

            <span>
              This delivery service does not have any pricing rules yet.
            </span>
          </div>
        )}

        {!isPending && !isError && data && data.length > 0 && (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Weight range</th>
                  <th>Price</th>
                  <th>Free shipping</th>
                  <th>Valid from</th>
                  <th>Valid to</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {data.map((rule) => (
                  <tr key={rule.id}>
                    <td>
                      <strong>
                        {rule.minWeightKg}–{rule.maxWeightKg} kg
                      </strong>
                    </td>

                    <td>{formatCurrency(rule.price)}</td>

                    <td>
                      {rule.freeFromOrderValue == null
                        ? "—"
                        : `From ${formatCurrency(rule.freeFromOrderValue)}`}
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default ServicePricingRulesDialog;
