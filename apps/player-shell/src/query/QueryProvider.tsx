"use client";

import {useState, type ReactNode} from "react";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

const makeQueryClient = () => {
    return new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
                staleTime: 30_000,
                refetchOnWindowFocus: false,
            },
        },
    });
}

export const QueryProvider = ({children}: { children: ReactNode }) => {
    const [queryClient] = useState(makeQueryClient);

    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
