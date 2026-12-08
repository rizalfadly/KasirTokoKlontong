import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { LogIn, Menu } from 'lucide-react';
import Brand from '../Components/Layout/Brand';
import MobileNav from '../Components/Layout/MobileNav';
import NotificationBell from '../Components/Layout/NotificationBell';
import Sidebar from '../Components/Layout/Sidebar';
import { menuFor } from '../Components/Layout/menu';
import { DialogProvider } from '../Components/Dialog';
import { FlashToasts, ToastProvider } from '../Components/Toast';
import IdleLogout from '../Components/Layout/IdleLogout';

/* Palet sama dengan halaman Masuk: ink #1B2420, yolk #F5B82E, paper #F6F6F2 */
const shell =
    'relative min-h-screen bg-[#F6F6F2] text-[#1B2420] antialiased selection:bg-[#F5B82E] selection:text-[#1B2420]';

const focusRing = 'outline-none focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60';

export default function KasirLayout({ children }) {
    const user = usePage().props.auth?.user;
    const [isCollapsed, setIsCollapsed] = useState(false);

    // Tamu (belum login)
    if (!user) {
        return (
            <div className={shell}>
                <header className="sticky top-0 z-20 border-b border-stone-200 bg-[#F6F6F2]">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
                        <Brand />
                        <Link
                            href="/login"
                            className={`inline-flex h-11 items-center gap-2 rounded-xl bg-[#F5B82E] px-5 text-sm font-bold text-[#1B2420] transition hover:bg-[#E8A91A] ${focusRing}`}
                        >
                            <LogIn className="h-4 w-4" />
                            Masuk
                        </Link>
                    </div>
                </header>
                <main>{children}</main>
            </div>
        );
    }

    const sections = menuFor(user.role);
    const canNotify = ['owner', 'admin', 'kasir'].includes(user.role);
    const canIdleLogout = ['owner', 'admin'].includes(user.role);

    return (
        <DialogProvider>
            <ToastProvider>
                <FlashToasts />
                {canIdleLogout && <IdleLogout minutes={30} warnSeconds={60} />}

                <div className={shell}>
                    <Sidebar user={user} sections={sections} isCollapsed={isCollapsed} />

                    <div className={`transition-[padding] duration-300 ${isCollapsed ? 'lg:pl-20' : 'lg:pl-64'} print:pl-0`}>
                        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-stone-200 bg-[#F6F6F2] px-4 md:px-8 print:hidden">
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsCollapsed((c) => !c)}
                                    aria-label={isCollapsed ? 'Perbesar menu samping' : 'Kecilkan menu samping'}
                                    aria-expanded={!isCollapsed}
                                    className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-white text-stone-600 transition hover:bg-stone-100 hover:text-[#1B2420] lg:flex ${focusRing}`}
                                >
                                    <Menu className="h-5 w-5" />
                                </button>

                                <div className="min-w-0 lg:hidden">
                                    <Brand />
                                </div>
                            </div>

                            {canNotify && (
                                <div className="ml-auto">
                                    <NotificationBell />
                                </div>
                            )}
                        </header>

                        <main className="pb-24 lg:pb-8">{children}</main>
                    </div>

                    <MobileNav user={user} sections={sections} />
                </div>
            </ToastProvider>
        </DialogProvider>
    );
}
