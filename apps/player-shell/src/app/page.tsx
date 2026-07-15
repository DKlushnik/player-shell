"use client";

import {BrandButton, BrandCard, themeConfig} from "theme-tenant-alpha";
import {Text} from "@common/components/Text/Text";
import {View} from "@common/components/View/View";
import styles from "./page.module.css";
import {useHomePage} from "@/app/useHomePage";

export default function HomePage() {
    const {brandId, locale, currency, changeTheme, isTenantAlpha, session, toLogin} = useHomePage()

    return (
        <View className="container stack">
            <BrandCard title="Player Shell">
                <Text>
                    Welcome back to {themeConfig.displayName}.
                </Text>
                <Text className={`textMuted ${styles.home__tenantLine}`}>
                    Tenant: <strong>{brandId}</strong> · Locale: {locale} · Currency: {currency}
                </Text>
            </BrandCard>
            <BrandCard title="Try switching brands">
                <Text className="textMuted">
                    Append a query param to switch the active tenant theme — no feature code changes required:
                </Text>
                <View className={`stack ${styles.home__switchRow}`}>
                    <Text>Change theme: </Text>
                    <BrandButton type="button" onClick={changeTheme}>
                        {isTenantAlpha ? 'Fallback theme' : 'Tenant Alpha theme'}
                    </BrandButton>
                </View>
            </BrandCard>
            {!session ? <View className="formActions">
                <BrandButton type="button" onClick={toLogin}>
                    Go to login
                </BrandButton>
            </View> : null}
        </View>
    );
}
