export const KNOWN_BRANDS = ["tenant-alpha"] as const;

export type BrandId = (typeof KNOWN_BRANDS)[number] | "fallback";

export interface TenantState {
  brandId: BrandId;
  locale: string;
  currency: string;
}

export const FALLBACK_TENANT: TenantState = {
  brandId: "fallback",
  locale: "en-US",
  currency: "USD",
};

const TENANT_DEFAULTS: Record<BrandId, Pick<TenantState, "locale" | "currency">> = {
  fallback: { locale: "en-US", currency: "USD" },
  "tenant-alpha": { locale: "en-US", currency: "USD" },
};

const isKnownBrand = (value: string | null): value is (typeof KNOWN_BRANDS)[number] => {
  return !!value && (KNOWN_BRANDS as readonly string[]).includes(value);
}

export const resolveTenant = (searchParams: URLSearchParams): TenantState => {
  const requestedBrand = searchParams.get("brand");
  const brandId: BrandId = isKnownBrand(requestedBrand) ? requestedBrand : "fallback";
  const defaults = TENANT_DEFAULTS[brandId];

  return {
    brandId,
    locale: searchParams.get("locale") ?? defaults.locale,
    currency: searchParams.get("currency") ?? defaults.currency,
  };
}
