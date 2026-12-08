import { Link } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import { ROLE_LABEL } from './menu';

function Avatar({ name = '?' }) {
    return (
        <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-base font-extrabold text-yolk"
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

const logoutCls =
    'flex shrink-0 items-center justify-center rounded-xl bg-stone-200 text-ink transition-colors hover:bg-rust hover:text-white';

export default function UserProfile({ user, onNavigate, minimized = false }) {
    const name = user.username ?? user.name ?? '?';

    if (minimized) {
        return (
            <div className="flex flex-col items-center gap-3">
                <Avatar name={name} />
                <Link href="/logout" method="post" as="button" onClick={onNavigate} aria-label="Keluar" title="Keluar" className={`h-10 w-10 ${logoutCls}`}>
                    <LogOut className="h-4 w-4" />
                </Link>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3">
            <Avatar name={name} />
            <div className="min-w-0 flex-1">
                <div className="truncate text-sm text-stone-600">{ROLE_LABEL[user.role] ?? user.role}</div>
                <div className="truncate text-sm font-bold text-ink">{name}</div>
            </div>
            <Link href="/logout" method="post" as="button" onClick={onNavigate} aria-label="Keluar" title="Keluar" className={`h-11 w-11 ${logoutCls}`}>
                <LogOut className="h-4 w-4" />
            </Link>
        </div>
    );
}
