"use client";

import React, {useRef} from "react";
import type {Field} from "@/hooks/useField";
import {View} from "@common/components/View/View";
import {Text} from "@common/components/Text/Text";
import {useValidationMessage} from "@/utilities/validation/messages";
import styles from "./Input.module.css";

interface InputProps {
    field: Field<any>;
    name: string;
    label: string;
    type?: "text" | "email" | "password" | "radio";
    placeholder?: string;
    autoComplete?: string;
    inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
    disabled?: boolean;
    className?: string;
    labelClass?: string;
    title?: string;
    value?: string;
}

export const Input = ({
                          field,
                          name,
                          label,
                          type = "text",
                          placeholder,
                          autoComplete,
                          inputMode,
                          disabled,
                          className,
                          labelClass,
                          title,
                          value
                      }: InputProps) => {
    const getMessage = useValidationMessage();
    const error = getMessage(field.issue);
    const errorId = `${name}-error`;
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <View
            className={`${styles.field} ${className || ""}`}
            onClick={() => {
                if (type === "radio") {
                    inputRef.current?.click();
                    inputRef.current?.focus();
                }
            }}
        >
            <label className={`${styles.field__label} ${labelClass || ""}`} htmlFor={name}>
                {label}
            </label>
            <input
                ref={inputRef}
                id={name}
                name={name}
                type={type}
                className={styles.field__control}
                placeholder={placeholder}
                autoComplete={autoComplete}
                inputMode={inputMode}
                disabled={disabled}
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                {...(type === "radio"
                    ? {
                        value,
                        checked: field.value === value,
                        onChange: () => field.setValue(value),
                    }
                    : {
                        value: field.value,
                        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                            field.setValue(event.target.value),
                    })}
            />
            {title ? <Text>{title}</Text> : null}
            {error ? (
                <Text id={errorId} className={styles.field__error}>
                    {error}
                </Text>
            ) : null}
        </View>
    );
};
