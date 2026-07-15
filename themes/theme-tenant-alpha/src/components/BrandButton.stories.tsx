import type { Story } from "@ladle/react";
import { BrandButton, type BrandButtonProps } from "./BrandButton";

export const Primary: Story<BrandButtonProps> = (props) => (
  <BrandButton {...props} variant="primary">
    Continue
  </BrandButton>
);

export const Secondary: Story<BrandButtonProps> = (props) => (
  <BrandButton {...props} variant="secondary">
    Cancel
  </BrandButton>
);

export const Disabled: Story<BrandButtonProps> = (props) => (
  <BrandButton {...props} variant="primary" disabled>
    Continue
  </BrandButton>
);
