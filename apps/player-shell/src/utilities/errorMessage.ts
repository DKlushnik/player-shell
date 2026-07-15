import {ApiError} from "@/api/types";

export const errorMessage = (error: unknown, fallback: string): string => {
    return error instanceof ApiError ? error.message : fallback;
}
