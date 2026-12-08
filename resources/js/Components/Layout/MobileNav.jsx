import { Link } from '@inertiajs/react';
import { Menu as MenuIcon, X } from 'lucide-react';
import { useState } from 'react';
import Brand from './Brand';
import NavMenu from './NavMenu';
import UserProfile from './UserProfile';
import { quickItems, useIsActive } from './menu';

export default function MobileNav({ user, sections }) {
    const [open, setOpen] = useState(false);
    const active = useIsActive();
    const close = () => setOpen(false);
    const quick = quickItems(sections);

    return (
        <>
            {/* Bar bawah (Mobile): item utama + tombol Menu dengan efek Glassmorphism */}
            <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-stone-300 bg-white px-2 py-1 print:hidden lg:hidden">
                {quick.map((i) => {
                    const isActive = active(i.href);
                    return (
                        <Link
                            key={i.href}
                            href={i.href}
                            className={
                                'flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-colors ' +
                                (isActive
                                    ? 'bg-yolk/30 text-ink'
                                    : 'text-stone-600 hover:text-ink')
                            }
                        >
                            <i.icon className="h-5 w-5" />
                            <span className="truncate max-w-[64px]">{i.label}</span>
                        </Link>
                    );
                })}
                <button
                    type="button"
                    onClick={() => setOpen(true)}
                    className="flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold text-stone-600 transition-colors hover:bg-stone-100 hover:text-ink"
                >
                    <MenuIcon className="h-5 w-5" />
                    <span>Menu</span>
                </button>
            </nav>

            {/* Laci Menu (Bottom Sheet) */}
            {open && (
                <div className="fixed inset-0 z-40 lg:hidden print:hidden">
                    <div className="absolute inset-0 bg-ink/60" onClick={close} />
                    <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-paper p-6">
                        <div className="mb-4 flex items-center justify-between gap-3 border-b border-stone-200 pb-4">
                            <Brand />
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Tutup menu"
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-200 text-ink hover:bg-stone-300 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <NavMenu sections={sections} onNavigate={close} />
                        <div className="mt-6 border-t border-stone-200 pt-4">
                            <UserProfile user={user} onNavigate={close} />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}