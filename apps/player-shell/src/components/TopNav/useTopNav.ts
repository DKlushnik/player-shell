import {useTenant} from "@/tenant/TenantContext";
import {useSession} from "@/session/SessionContext";
import {usePathname, useRouter} from "next/navigation";

export const useTopNav = () => {
    const {brandId, locale, currency} = useTenant();
    const {session, clearSession} = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const changeTheme = () => {
        const theme = brandId === "tenant-alpha" ? "?brand=" : '?brand=tenant-alpha'
        router.replace(window.location.pathname + theme)
    }

    const handleLogout = () => {
        clearSession();
        router.push("/");
    }

    const isActive = (href: string) => pathname === href;

    return {
        brandId, locale, handleLogout, session, currency, changeTheme, isActive
    }
}
