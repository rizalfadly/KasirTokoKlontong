export default function DangerButton({ className = '', disabled, children, ...props }) {
    return (
        <button
            {...props}
            disabled={disabled}
            className={
                'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-rust px-5 text-sm font-bold text-white transition-colors hover:bg-red-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ' +
                className
            }
        >
            {children}
        </button>
    );
}
