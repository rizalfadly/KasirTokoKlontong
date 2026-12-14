import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';

/*
 * Layout untuk halaman tamu (lupa kata sandi, daftar, dll.).
 * Palet sama dengan halaman Masuk: ink #1B2420, yolk #F5B82E, paper #F6F6F2.
 */
const FONT = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };

export default function GuestLayout({ children }) {
    const { store } = usePage().props;
    const name = store?.name || 'Brian Berkah Telur';
    const logo = store?.logo_url;

    return (
        <div
            className="flex min-h-screen flex-col items-center justify-center bg-[#F6F6F2] px-4 py-10 text-[#1B2420] selection:bg-[#F5B82E] selection:text-[#1B2420]"
            style={FONT}
        >
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;700;800&display=swap"
            />

            <Link
                href="/"
                className="mb-8 flex items-center gap-3 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60"
            >
                {logo ? (
                    <img src={logo} alt="" className="h-12 w-12 rounded-xl bg-white object-contain p-1" />
                ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B2420] p-2.5 text-[#F5B82E]">
                        <ApplicationLogo className="h-full w-full fill-current" />
                    </span>
                )}
                <span className="text-xl font-bold tracking-tight">{name}</span>
            </Link>

            <main className="w-full max-w-sm">{children}</main>

            <footer className="mt-10 text-center text-sm text-stone-500">
                &copy; {new Date().getFullYear()} BRIAN DEVELOPMENT. All rights reserved.
            </footer>
        </div>
    );
}
