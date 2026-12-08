import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({ active = false, className = '', children, ...props }) {
    return (
        <Link
            {...props}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 w-full items-center border-l-4 py-2 pe-4 ps-3 text-base font-medium transition-colors focus:outline-none ${
                active
                    ? 'border-yolk bg-yolk/20 text-ink'
                    : 'border-transparent text-stone-700 hover:border-stone-400 hover:bg-stone-100 hover:text-ink focus-visible:bg-stone-100'
            } ${className}`}
        >
            {children}
        </Link>
    );
}
