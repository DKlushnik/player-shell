export interface ThemeConfig {
  brandId: string;
  displayName: string;
  logo: {
    text: string;
    iconUrl?: string;
  };
  defaultLocale: string;
  defaultCurrency: string;
  supportEmail: string;
}

const themeConfig: ThemeConfig = {
  brandId: "tenant-alpha",
  displayName: "Alpha Rewards",
  logo: {
    text: "Alpha Rewards",
  },
  defaultLocale: "en-US",
  defaultCurrency: "USD",
  supportEmail: "support@tenant-alpha.example",
};

export default themeConfig;
