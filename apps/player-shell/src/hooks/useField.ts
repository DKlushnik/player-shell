"use client";

import {useMemo, useState} from "react";
import {runValidators, type ValidationIssue, type Validator} from "@/utilities/validation/validators";

export interface UseFieldOptions<T = string> {
    initialValue?: T;
    validators?: Validator<T>[];
}

export interface Field<T = string> {
    value: T;
    setValue: (value: T) => void;
    touched: boolean;
    issue: ValidationIssue | undefined;
    validate: () => ValidationIssue | undefined;
    reset: () => void;
}

export const useField = <T = string>({
                                         initialValue,
                                         validators = [],
                                     }: UseFieldOptions<T> = {}): Field<T> => {
    const [value, setValueState] = useState<T>(
        initialValue ?? ("" as T),
    );

    const [touched, setTouched] = useState(false);
    const [issue, setIssue] = useState<ValidationIssue>();

    return useMemo(
        () => ({
            value,
            touched,
            issue,
            setValue: (next: T) => {
                setValueState(next);

                if (touched) {
                    setIssue(runValidators(next, validators));
                }
            },

            validate: () => {
                const result = runValidators(value, validators);

                setIssue(result);
                setTouched(true);

                return result;
            },

            reset: () => {
                setValueState(initialValue ?? ("" as T));
                setTouched(false);
                setIssue(undefined);
            },
        }),
        [initialValue, issue, touched, validators, value],
    );
}

export const validateAll = (fields: Pick<Field, "validate">[]): boolean => {
    return fields.map((field) => {
        return field.validate()
    }).every((issue) => !issue);
}
