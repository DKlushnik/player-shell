import {useRouter} from "next/navigation";
import {useTenant} from "@/tenant/TenantContext";
import {useSession} from "@/session/SessionContext";
import {useLogin} from "@/api/hooks";
import {useField, validateAll} from "@/hooks/useField";
import type {FormEvent} from "react";
import {ApiError} from "@/api/types";
import {email, minLength, required} from "@/utilities/validation/validators";

const EMAIL_VALIDATORS = [required, email];
const PASSWORD_VALIDATORS = [required, minLength(6)];

export const useLoginPage = () => {
    const router = useRouter();
    const {brandId} = useTenant();
    const {setSession} = useSession();
    const login = useLogin();

    const emailField = useField({validators: EMAIL_VALIDATORS});
    const passwordField = useField({validators: PASSWORD_VALIDATORS});

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!validateAll([emailField, passwordField])) {
            return;
        }

        login.mutate(
            {email: emailField.value, password: passwordField.value, brandId},
            {
                onSuccess: (session) => {
                    setSession(session);
                    router.push("/account/billing");
                },
            },
        );
    }

    const submitError = login.isError
        ? login.error instanceof ApiError
            ? login.error.message
            : "Something went wrong. Please try again."
        : null;

    const isDisabledSubmit = !emailField.value || !passwordField.value || login.isPending

    return {
        submitError, handleSubmit, passwordField, emailField, login, isDisabledSubmit
    }
}
