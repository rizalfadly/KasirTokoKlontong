export default function SecondaryButton({ type = 'button', className = '', disabled, children, ...props }) {
    return (
        <button
            {...props}
            type={type}
            disabled={disabled}
            className={
                'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-5 text-sm font-bold text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50 ' +
                className
            }
        >
            {children}
        </button>
    );
}
