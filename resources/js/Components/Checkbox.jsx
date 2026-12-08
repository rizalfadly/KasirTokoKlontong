export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'h-5 w-5 rounded border-2 border-stone-400 text-ink focus:ring-4 focus:ring-yolk/40 ' +
                className
            }
        />
    );
}
