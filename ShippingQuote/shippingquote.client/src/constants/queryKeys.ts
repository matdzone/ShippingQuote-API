export const queryKeys = {
  dashboard: ["dashboard"] as const,

  carriers: {
    all: ["carriers"] as const,

    list: (page: number, pageSize: number, search: string) =>
      ["carriers", { page, pageSize, search }] as const,

    lookup: ["carriers", "lookup"] as const,
  },

  deliveryServices: {
    all: ["delivery-services"] as const,

    list: (page: number, pageSize: number, carrierId?: number, type?: string) =>
      ["delivery-services", { page, pageSize, carrierId, type }] as const,

    lookup: ["delivery-services", "lookup"] as const,
  },

  pricingRules: {
    all: ["pricing-rules"] as const,

    list: (
      page: number,
      pageSize: number,
      deliveryServiceId?: number,
      isActive?: boolean,
    ) =>
      [
        "pricing-rules",
        {
          page,
          pageSize,
          deliveryServiceId,
          isActive,
        },
      ] as const,

    byService: (carrierId: number, serviceId: number) =>
      [
        "pricing-rules",
        "by-service",
        {
          carrierId,
          serviceId,
        },
      ] as const,
  },
} as const;
