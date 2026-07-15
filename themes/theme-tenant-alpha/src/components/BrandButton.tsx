"use client";

import type { ButtonHTMLAttributes, ReactElement } from "react";
import styles from "./BrandButton.module.css";

export interface BrandButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  variant?: "primary" | "secondary";
  title?: string | ReactElement;
  titleClassName?: string;
  active?: boolean;
}

export function BrandButton({
  variant = "primary",
  title,
  titleClassName,
  active,
  disabled,
  className,
  children,
  ...props
}: BrandButtonProps) {
  const classes = [
    styles.button,
    variant === "secondary" ? styles["button--secondary"] : "",
    active ? "active" : "",
    disabled ? "disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button className={classes} disabled={disabled} {...props}>
      <span className={titleClassName || "button__label p1"}>
        {title}
        {children}
      </span>
    </button>
  );
}
