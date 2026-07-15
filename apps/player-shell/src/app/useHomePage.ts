import {useTenant} from "@/tenant/TenantContext";
import {useRouter} from "next/navigation";
import {useSession} from "@/session/SessionContext";

export const useHomePage = () => {
    const {brandId, locale, currency} = useTenant();
    const router = useRouter();
    const isTenantAlpha = brandId === "tenant-alpha";
    const {session} = useSession();
    const changeTheme = () => {
        router.replace(isTenantAlpha ? "/?brand=" : '/?brand=tenant-alpha')
    }

    const toLogin = () => {
        router.push("/auth/login")
    }

    return {
        brandId,
        locale,
        currency,
        toLogin,
        changeTheme,
        session,
        isTenantAlpha
    }
}
