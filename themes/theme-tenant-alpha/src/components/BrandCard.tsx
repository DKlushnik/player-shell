import type { ReactNode } from "react";
import styles from "./BrandCard.module.css";

export interface BrandCardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function BrandCard({ title, children, className }: BrandCardProps) {
  const classes = [styles.card, className].filter(Boolean).join(" ");

  return (
    <div className={classes}>
      {title && <h3 className={styles.card__title}>{title}</h3>}
      <div className={styles.card__body}>{children}</div>
    </div>
  );
}
