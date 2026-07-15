import {useSession} from "@/session/SessionContext";
import {useTenant} from "@/tenant/TenantContext";
import {useField} from "@/hooks/useField";
import {useRouter} from "next/navigation";
import {useBillingSummary, useSubmitPayment} from "@/api/hooks";
import {type FormEvent, useEffect, useState} from "react";

export const SUBSCRIPTION_PLANS = [
    {id: "basic", label: "Basic", amount: 9.99},
    {id: "pro", label: "Pro", amount: 19.99},
    {id: "premium", label: "Premium", amount: 49.99},
] as const;

export const useBillingPage = () => {
    const {session} = useSession();
    const {brandId, locale, currency} = useTenant();
    const subscription = useField<string>({
        initialValue: String(SUBSCRIPTION_PLANS[0].amount),
    });
    const router = useRouter();
    const summaryQuery = useBillingSummary(session ? {userId: session.userId, brandId} : null);
    const payment = useSubmitPayment();

    const [hasCheckedSession, setHasCheckedSession] = useState(false);

    useEffect(() => {
        setHasCheckedSession(true);
    }, []);

    useEffect(() => {
        if (hasCheckedSession && !session) {
            router.push('/')
        }
    }, [hasCheckedSession, router, session]);

    const currentPlanAmount = summaryQuery.data?.currentPlanAmount ?? null;
    const isPlanDisabled = (amount: number) => currentPlanAmount != null && amount <= currentPlanAmount;

    useEffect(() => {
        if (!summaryQuery.isSuccess) {
            return;
        }
        if (!isPlanDisabled(Number(subscription.value))) {
            return;
        }
        const nextAvailable = SUBSCRIPTION_PLANS.find((plan) => !isPlanDisabled(plan.amount));
        if (nextAvailable) {
            subscription.setValue(String(nextAvailable.amount));
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [summaryQuery.isSuccess, currentPlanAmount]);

    const plans = SUBSCRIPTION_PLANS.map((plan) => ({
        ...plan,
        disabled: isPlanDisabled(plan.amount),
        isCurrent: currentPlanAmount === plan.amount,
    }));

    const amount = Number(subscription.value);
    const isAmountValid = subscription.value.trim() !== "" && !Number.isNaN(amount) && amount > 0;

    const handlePay = (event: FormEvent) => {
        event.preventDefault();
        if (!session || !isAmountValid || isPlanDisabled(amount)) {
            return;
        }
        payment.mutate(
            {userId: session.userId, brandId, amount, currency},
        );
    }

    const isPayDisabled = payment.isPending || !summaryQuery.isSuccess || !isAmountValid || isPlanDisabled(amount);

    return {
        summary: summaryQuery.data,
        handlePay,
        locale,
        summaryQuery,
        payment,
        subscription,
        isPayDisabled,
        plans,
    }
}
