import { usePage } from '@inertiajs/react';

export default function Brand({ minimized = false }) {
    const { store } = usePage().props;
    const name = store?.name || 'Brian Berkah Telur';
    const logo = store?.logo_url || '/images/logotoko.png';

    return (
        <div className={`flex items-center gap-3 ${minimized ? 'w-full justify-center' : ''}`}>
            <img
                src={logo}
                alt={minimized ? name : ''}
                className="h-11 w-11 shrink-0 rounded-xl border border-stone-200 bg-white object-contain p-1"
            />
            {!minimized && <div className="min-w-0 line-clamp-2 text-base font-bold leading-tight tracking-tight text-ink">{name}</div>}
        </div>
    );
}
