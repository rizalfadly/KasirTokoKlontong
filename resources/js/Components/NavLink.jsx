import { Link } from '@inertiajs/react';

export default function NavLink({ active = false, className = '', children, ...props }) {
    return (
        <Link
            {...props}
            aria-current={active ? 'page' : undefined}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-bold leading-5 transition-colors focus:outline-none ' +
                (active
                    ? 'border-yolk text-ink'
                    : 'border-transparent text-stone-600 hover:border-stone-400 hover:text-ink focus-visible:border-stone-400 focus-visible:text-ink') +
                ' ' + className
            }
        >
            {children}
        </Link>
    );
}
