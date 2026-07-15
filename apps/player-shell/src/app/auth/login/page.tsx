"use client";

import {BrandButton, BrandCard} from "theme-tenant-alpha";
import {Input} from "@/components/Input/Input";
import {View} from "@common/components/View/View";
import {useLoginPage} from "@/app/auth/login/useLoginPage";

export default function LoginPage() {
    const {handleSubmit, emailField, passwordField, submitError, login, isDisabledSubmit} = useLoginPage()

    return (
        <View className="container">
            <BrandCard title="Log in">
                <form className="stack" onSubmit={handleSubmit} noValidate>
                    <Input
                        field={emailField}
                        name="email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                    />
                    <Input
                        field={passwordField}
                        name="password"
                        label="Password"
                        type="password"
                        autoComplete="current-password"
                    />
                    {submitError && (
                        <View className="alert alert--error" role="alert">
                            {submitError}
                        </View>
                    )}
                    <View className="formActions">
                        <BrandButton type="submit" disabled={isDisabledSubmit}>
                            {login.isPending ? "Logging in…" : "Log in"}
                        </BrandButton>
                    </View>
                </form>
            </BrandCard>
        </View>
    );
}
