import { Head } from '@inertiajs/react';
import { ArrowLeft, Clock, Home, RefreshCw, SearchX, Wrench } from 'lucide-react';

const PESAN = {
    404: {
        icon: SearchX,
        judul: 'Halaman tidak ditemukan',
        isi: 'Alamat yang Anda buka tidak ada atau sudah dipindahkan. Periksa lagi alamatnya, atau kembali ke dashboard.',
    },
    500: {
        icon: Wrench,
        judul: 'Terjadi kesalahan di server',
        isi: 'Maaf, ada masalah di sisi aplikasi. Data transaksi Anda tetap aman. Coba muat ulang, dan kalau masih terjadi, hubungi admin.',
    },
    503: {
        icon: Clock,
        judul: 'Sedang dalam perawatan',
        isi: 'Aplikasi sedang diperbarui. Silakan coba lagi beberapa menit lagi.',
    },
};

export default function Error({ status = 500 }) {
    const m = PESAN[status] ?? PESAN[500];
    const Icon = m.icon;

    return (
        <div className="flex min-h-screen items-center justify-center bg-paper p-6 text-ink">
            <Head title={`${status} - ${m.judul}`} />

            <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-yolk">
                    <Icon className="h-8 w-8" />
                </div>

                <div className="mt-5 text-6xl font-extrabold tracking-tight">{status}</div>
                <h1 className="mt-2 text-xl font-bold">{m.judul}</h1>
                <p className="mt-2 text-base text-stone-700">{m.isi}</p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => (window.history.length > 1 ? window.history.back() : window.location.assign('/dashboard'))}
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-stone-300 bg-white font-bold transition-colors hover:border-ink"
                    >
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </button>
                    {/* <a> biasa (bukan Link) supaya halaman dimuat ulang penuh */}
                    <a
                        href="/dashboard"
                        className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-yolk font-bold text-ink transition-colors hover:bg-yolk-dark"
                    >
                        <Home className="h-4 w-4" /> Ke dashboard
                    </a>
                </div>

                {status >= 500 && (
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline"
                    >
                        <RefreshCw className="h-4 w-4" /> Muat ulang halaman
                    </button>
                )}
            </div>
        </div>
    );
}
