import React, {type RefObject} from 'react';

type IViewProps = React.PropsWithChildren<
    React.HTMLAttributes<HTMLDivElement> & {
    className?: string;
    handleRightClick?: React.MouseEventHandler<HTMLDivElement>;
    onEnterPress?: React.KeyboardEventHandler<HTMLDivElement>;
    divRef?: RefObject<HTMLDivElement | null>;
}
>;

const getOnEnterPress = (
    props: IViewProps,
): React.KeyboardEventHandler<HTMLDivElement> | undefined => {
    if (!props.onKeyPress && !props.onEnterPress) {
        return undefined;
    }

    if (!props.onEnterPress) {
        return props.onKeyPress;
    }

    return function (this: HTMLDivElement, e: React.KeyboardEvent<HTMLDivElement>) {
        if (e.key === 'Enter') {
            props.onEnterPress?.call(this, e);
        }

        if (props.onKeyPress) {
            props.onKeyPress.call(this, e);
        }
    };
};

export const View = (props: IViewProps) => {
    const {handleRightClick, divRef, className, children, ...rest} = props as IViewProps;
    const p: React.HTMLAttributes<HTMLDivElement> = {
        ...rest,
        className: className || '',
        onKeyPress: getOnEnterPress(props),
    };

    return (
        <div {...p} ref={divRef} onContextMenu={handleRightClick}>
            {children}
        </div>
    );
};
