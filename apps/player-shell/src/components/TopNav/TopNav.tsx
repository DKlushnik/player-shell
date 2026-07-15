"use client";

import Link from "next/link";
import {BrandButton} from "theme-tenant-alpha";
import {Text} from "@common/components/Text/Text";
import {View} from "@common/components/View/View";
import {useTopNav} from "@/components/TopNav/useTopNav";
import styles from "./TopNav.module.css";
import ThemeDarkIcon from "@/icons/theme-dark.svg"
import ThemeLightIcon from "@/icons/theme-light.svg"
import Image from "next/image";

export function TopNav() {
    const {session, brandId, currency, handleLogout, locale, changeTheme, isActive} = useTopNav()

    const linkClass = (href: string) =>
        `${styles.nav__link} ${isActive(href) ? styles["nav__link--active"] : ""}`

    return (
        <nav className={styles.nav}>
            <Text className={styles.nav__brand}>Player Shell</Text>
            <View className={styles.nav__links}>
                <Link className={linkClass("/")} href="/">
                    Home
                </Link>
                {!session ? <Link className={linkClass("/auth/login")} href="/auth/login">
                    Login
                </Link> : null}
                {session ? (
                    <Link className={linkClass("/account/billing")} href="/account/billing">
                        Billing
                    </Link>
                ) : null}
            </View>
            <View className={styles.nav__session}>
                <Text className={`badge ${styles.nav__theme}`} onClick={changeTheme}>
                    {brandId === 'tenant-alpha'
                        ? <Image src={ThemeDarkIcon} alt="fallback" width={20} height={20}/>
                        : <Image src={ThemeLightIcon} alt="tenant-alpha" width={20} height={20}/>
                    } · {locale} · {currency}
                </Text>
                {session ? (
                    <BrandButton type="button" onClick={handleLogout}>
                        Log out
                    </BrandButton>
                ) : <View/>}
            </View>

        </nav>
    );
}
