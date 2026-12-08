export default function PrimaryButton({ className = '', disabled, children, ...props }) {
    return (
        <button
            {...props}
            disabled={disabled}
            className={
                'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-yolk px-5 text-sm font-bold text-ink transition-colors hover:bg-yolk-dark active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500 ' +
                className
            }
        >
            {children}
        </button>
    );
}
