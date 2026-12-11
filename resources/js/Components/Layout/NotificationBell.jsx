import { router } from '@inertiajs/react';
import { Ban, Bell, CheckCheck, ClipboardCheck, Info, Package, PackagePlus, SlidersHorizontal, Wallet } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const POLL_MS = 10000; // cek notifikasi baru tiap 10 detik

const KIND = {
    opname: [ClipboardCheck, 'bg-stone-100 text-ink '],
    shift: [Wallet, 'bg-stone-100 text-ink '],
    void: [Ban, 'bg-rust/10 text-rust '],
    stock_low: [Package, 'bg-yolk/25 text-ink '],
    stock_out: [Package, 'bg-rust/10 text-rust '],
    purchase: [PackagePlus, 'bg-stone-100 text-ink '],
    adjustment: [SlidersHorizontal, 'bg-stone-100 text-ink '],
};

const xsrf = () => decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] ?? '');

const post = (url) =>
    fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-XSRF-TOKEN': xsrf(), 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' },
    });

function ago(iso) {
    const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return 'baru saja';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} mnt lalu`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} jam lalu`;
    return `${Math.floor(h / 24)} hari lalu`;
}

function KindIcon({ kind }) {
    const [Icon, style] = KIND[kind] ?? [Info, 'bg-stone-100 text-stone-600'];

    return (
        <div className={'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ' + style}>
            <Icon className="h-5 w-5" strokeWidth={2.2} />
        </div>
    );
}

export default function NotificationBell() {
    const [open, setOpen] = useState(false);
    const [data, setData] = useState({ unread: 0, items: [] });
    const [toast, setToast] = useState(null);
    const lastUnread = useRef(null);
    const box = useRef(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch('/notifikasi', {
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!res.ok) return;
            const json = await res.json();

            // Ada notifikasi baru sejak pengecekan terakhir -> tampilkan pemberitahuan singkat
            if (lastUnread.current !== null && json.unread > lastUnread.current) {
                const latest = json.items.find((n) => !n.read);
                if (latest) {
                    setToast(latest);
                    setTimeout(() => setToast(null), 6000);
                }
            }

            lastUnread.current = json.unread;
            setData(json);
        } catch {
            // jaringan terputus: coba lagi pada putaran berikutnya
        }
    }, []);

    // Cek berkala, dan langsung cek saat tab kembali dibuka
    useEffect(() => {
        load();

        const timer = setInterval(() => {
            if (document.visibilityState === 'visible') load();
        }, POLL_MS);

        const onVisible = () => document.visibilityState === 'visible' && load();
        document.addEventListener('visibilitychange', onVisible);

        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', onVisible);
        };
    }, [load]);

    // Klik di luar panel -> panel menutup
    useEffect(() => {
        if (!open) return;

        const close = (e) => {
            if (box.current && !box.current.contains(e.target)) setOpen(false);
        };
        const onKey = (e) => e.key === 'Escape' && setOpen(false);
        document.addEventListener('mousedown', close);
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('mousedown', close);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    function openItem(n) {
        setOpen(false);
        setToast(null);

        if (!n.read) {
            post(`/notifikasi/${n.id}/baca`);
            setData((d) => ({
                unread: Math.max(0, d.unread - 1),
                items: d.items.map((i) => (i.id === n.id ? { ...i, read: true } : i)),
            }));
            lastUnread.current = Math.max(0, (lastUnread.current ?? 1) - 1);
        }

        if (n.url) router.visit(n.url);
    }

    async function readAll() {
        await post('/notifikasi/baca-semua');
        lastUnread.current = 0;
        setData((d) => ({ unread: 0, items: d.items.map((i) => ({ ...i, read: true })) }));
    }

    return (
        <div ref={box} className="relative">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-label={data.unread > 0 ? `Notifikasi, ${data.unread} belum dibaca` : 'Notifikasi'}
                aria-expanded={open}
                aria-haspopup="true"
                className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-stone-300 bg-white text-ink transition-colors hover:border-ink"
            >
                <Bell
                    className={'h-5 w-5 ' + (data.unread > 0 ? 'bell-shake' : '')}
                    strokeWidth={2}
                />
                {data.unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rust px-1 text-xs font-extrabold text-white">
                        {data.unread > 9 ? '9+' : data.unread}
                    </span>
                )}
            </button>

            {/* Pemberitahuan singkat (Toast) saat ada notifikasi baru */}
            {toast && !open && (
                <button
                    type="button"
                    onClick={() => openItem(toast)}
                    role="status"
                    className="absolute right-0 top-full z-50 mt-3 flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border-2 border-ink bg-white p-4 text-left transition-colors hover:bg-stone-100"
                >
                    <KindIcon kind={toast.kind} />
                    <div className="min-w-0 flex-1">
                        <div className="mb-0.5 text-sm text-stone-600">Notifikasi baru</div>
                        <div className="text-sm font-bold text-ink truncate">{toast.title}</div>
                        <div className="mt-0.5 line-clamp-2 text-sm text-stone-600">{toast.body}</div>
                    </div>
                </button>
            )}

            {/* Popover Panel Daftar Notifikasi */}
            {open && (
                <div className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-stone-300 bg-white shadow-md sm:w-96">
                    <div className="flex items-center justify-between border-b border-stone-200 bg-paper px-5 py-3">
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-extrabold text-ink">Notifikasi</h2>
                            {data.unread > 0 && (
                                <span className="rounded-full bg-yolk px-2 py-0.5 text-sm font-bold text-ink">
                                    {data.unread} baru
                                </span>
                            )}
                        </div>
                        {data.unread > 0 && (
                            <button
                                type="button"
                                onClick={readAll}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-bold underline-offset-4 hover:underline"
                            >
                                <CheckCheck className="h-4 w-4" /> Tandai semua dibaca
                            </button>
                        )}
                    </div>

                    {data.items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-4 py-12 text-center text-sm text-stone-600">
                            <Bell className="mx-auto mb-3 h-10 w-10 text-stone-400" />
                            <span className="text-base font-bold text-ink">Belum ada notifikasi</span>
                            <p className="mt-1 text-sm text-stone-600">Informasi aktivitas toko akan muncul di sini.</p>
                        </div>
                    ) : (
                        <ul className="max-h-[380px] divide-y divide-stone-200 overflow-y-auto">
                            {data.items.map((n) => (
                                <li key={n.id}>
                                    <button
                                        type="button"
                                        onClick={() => openItem(n)}
                                        className={
                                            'flex w-full items-start gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-stone-100 ' +
                                            (n.read ? 'bg-white' : 'bg-yolk/15')
                                        }
                                    >
                                        <KindIcon kind={n.kind} />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <span className={'truncate text-sm ' + (n.read ? 'font-bold text-stone-700' : 'font-extrabold text-ink')}>
                                                    {n.title}
                                                </span>
                                                <span className="shrink-0 text-sm text-stone-600">{ago(n.time)}</span>
                                            </div>
                                            <div className="line-clamp-2 text-sm leading-relaxed text-stone-600">{n.body}</div>
                                        </div>
                                        {!n.read && <span aria-label="Belum dibaca" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-ink" />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}