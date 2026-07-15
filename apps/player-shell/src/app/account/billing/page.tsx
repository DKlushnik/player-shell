"use client";

import {BrandButton, BrandCard} from "theme-tenant-alpha";
import {View} from "@common/components/View/View";
import {Text} from "@common/components/Text/Text";
import {Input} from "@/components/Input/Input";
import {useBillingPage} from "@/app/account/billing/useBillingPage";
import {errorMessage} from "@/utilities/errorMessage";
import {formatMoney} from "@/utilities/formatMoney";
import styles from "./page.module.css";

export default function BillingPage() {
    const {summaryQuery, subscription, handlePay, summary, locale, payment, isPayDisabled, plans} = useBillingPage()
    return (
        <View className="container stack">
            <BrandCard title="Make a payment">
                <form className="stack" onSubmit={handlePay} noValidate>
                    <Text>Choose a subscription</Text>
                    {plans.map((plan) => (
                        <Input
                            key={plan.id}
                            field={subscription}
                            label={`${plan.label} — ${formatMoney(plan.amount, summary?.currency ?? "USD", locale)} / month${plan.isCurrent ? " · current plan" : ""}`}
                            name={plan.id}
                            type="radio"
                            value={String(plan.amount)}
                            disabled={plan.disabled}
                            autoComplete="amount"
                            className={styles.invoices__subscription}
                        />
                    ))}
                    {payment.isError && (
                        <View className="alert alert--error" role="alert">
                            {errorMessage(payment.error, "Payment failed. Please try again.")}
                        </View>
                    )}
                    {payment.isSuccess && payment.data && (
                        <View className="alert alert--success" role="status">
                            Payment of {formatMoney(payment.data.amount, payment.data.currency, locale)} received.
                        </View>
                    )}
                    <View className="formActions">
                        <BrandButton type="submit" disabled={isPayDisabled}>
                            {payment.isPending ? "Processing…" : "Pay"}
                        </BrandButton>
                    </View>
                </form>
            </BrandCard>
            <BrandCard title="Billing summary">
                {summaryQuery.isPending && (
                    <View className="stack" aria-busy="true" aria-live="polite">
                        <View className={`${styles.skeleton} ${styles["skeleton--lg"]}`}/>
                        <View className={`${styles.skeleton} ${styles["skeleton--md"]}`}/>
                        <View className={`${styles.skeleton} ${styles["skeleton--sm"]}`}/>
                    </View>
                )}
                {summaryQuery.isError && (
                    <View className="stack">
                        <View className="alert alert--error" role="alert">
                            {errorMessage(summaryQuery.error, "Failed to load billing information.")}
                        </View>
                        <View className="formActions">
                            <BrandButton type="button" variant="secondary" onClick={() => summaryQuery.refetch()}>
                                Retry
                            </BrandButton>
                        </View>
                    </View>
                )}
                {summaryQuery.isSuccess && summary && (
                    <View className="stack">
                        <Text>
                            Current balance: <strong>{formatMoney(summary.balance, summary.currency, locale)}</strong>
                        </Text>

                        {summary.invoices.length === 0 ? (
                            <View className={styles.emptyState}>No invoices yet.</View>
                        ) : (
                            <ul className={`stack ${styles.invoices}`}>
                                {summary.invoices.map((invoice) => (
                                    <li key={invoice.id} className={styles.invoices__row}>
                                        <Text>
                                            {invoice.description}
                                            <br/>
                                            <Text className="textMuted">{invoice.date}</Text>
                                        </Text>
                                        <Text className={styles.invoices__amount}>
                                            {formatMoney(invoice.amount, summary.currency, locale)}
                                            <br/>
                                            <Text className="badge">{invoice.status}</Text>
                                        </Text>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </View>
                )}
            </BrandCard>
        </View>
    );
}
