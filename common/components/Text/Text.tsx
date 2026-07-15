import React, { type CSSProperties } from 'react';

export interface ITextProps {
    className?: string;
    id?: string;
    style?: CSSProperties;
    textRef?: any;
    children?: any;
    value?: string;
    el?: 'span' | 'p';
    onClick?: (e?: React.MouseEvent<HTMLDivElement>) => void;
    stopPropagation?: boolean;
    disabled?: boolean;
}

export const Text = (props: ITextProps) => {
    const onClickStopPropagation = (e: React.MouseEvent<HTMLDivElement>) => {
        e.stopPropagation();
        e.preventDefault();
        if (props.onClick) {
            props.onClick(e);
        }
    };

    const handleClick = (e: React.MouseEvent) =>
        props.stopPropagation ? onClickStopPropagation(e as any) : props.onClick?.(e as any);

    const p = {
        className: props.className || '',
        id: props.id || '',
        style: props.style,
        ref: props.textRef,
        onClick: props.onClick ? handleClick : undefined,
    };

    const content = props.value;

    return props.el === 'p' ? (
        <p {...(p as React.HTMLAttributes<HTMLParagraphElement>)}>
            {content == null ? props.children : content}
        </p>
    ) : (
        <span {...(p as React.HTMLAttributes<HTMLSpanElement>)}>
      {content == null ? props.children : content}
    </span>
    );
};
