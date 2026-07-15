import type { Story } from "@ladle/react";
import { BrandCard, type BrandCardProps } from "./BrandCard";
import { BrandButton } from "./BrandButton";

export const WithTitle: Story<BrandCardProps> = (props) => (
  <BrandCard {...props} title="Billing summary">
    <p>Current balance: $128.50</p>
  </BrandCard>
);

export const WithAction: Story<BrandCardProps> = (props) => (
  <BrandCard {...props} title="Make a payment">
    <p>Choose a subscription plan.</p>
    <div style={{ marginTop: "0.75rem" }}>
      <BrandButton variant="primary">Pay</BrandButton>
    </div>
  </BrandCard>
);

export const WithoutTitle: Story<BrandCardProps> = (props) => (
  <BrandCard {...props}>
    <p>A card without a title.</p>
  </BrandCard>
);
