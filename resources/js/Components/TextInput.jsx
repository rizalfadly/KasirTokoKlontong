import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export default forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, ...props },
    ref,
) {
    const localRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'min-h-11 rounded-xl border-2 border-stone-300 bg-white px-3 text-base text-ink placeholder:text-stone-400 focus:border-ink focus:ring-4 focus:ring-yolk/40 ' +
                className
            }
            ref={localRef}
        />
    );
});
