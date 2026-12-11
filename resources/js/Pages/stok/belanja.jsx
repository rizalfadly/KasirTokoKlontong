import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, ClipboardCopy, Printer } from 'lucide-react';
import KasirLayout from '../../Layouts/KasirLayout';
import { useToast } from '../../Components/Toast';
import { num } from '../../lib/format';

const DECIMAL_UNITS = ['kilo', 'liter'];

// Saran beli: isi kembali sampai dua kali batas minimum (minimal 1)
function saran(p) {
    const kurang = Math.max(p.min_stock * 2 - p.stock, 1);
    return DECIMAL_UNITS.includes(p.unit) ? Math.ceil(kurang * 10) / 10 : Math.ceil(kurang);
}

const btn =
    'inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-ink';

export default function Belanja({ items }) {
    const toast = useToast();

    const tanggal = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    // navigator.clipboard hanya ada di koneksi aman (HTTPS atau localhost). Di jaringan toko (http://IP)
    // dipakai cara cadangan lewat kolom teks tersembunyi.
    function salinTeks(teks) {
        if (window.isSecureContext && navigator.clipboard?.writeText) {
            return navigator.clipboard.writeText(teks);
        }
        return new Promise((resolve, reject) => {
            const ta = document.createElement('textarea');
            ta.value = teks;
            ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand('copy') ? resolve() : reject(new Error('gagal'));
            } catch (e) {
                reject(e);
            } finally {
                document.body.removeChild(ta);
            }
        });
    }

    function salin() {
        const teks = [
            `Daftar belanja ${tanggal}`,
            ...items.map((p) => `- ${p.name}: ${num(saran(p))} ${p.unit} (sisa ${num(p.stock)}, minimum ${num(p.min_stock)})`),
        ].join('\n');

        salinTeks(teks)
            .then(() => toast.success('Daftar belanja disalin.'))
            .catch(() => toast.error('Tidak bisa menyalin. Gunakan tombol Cetak.'));
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6 px-4 py-4 md:px-8">
            <Head title="Daftar belanja" />

            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight">Daftar belanja</h1>
                    <p className="mt-1 max-w-xl text-sm text-stone-600">
                        Produk yang stoknya sudah di batas minimum atau di bawahnya, yang paling kritis di atas.
                        Saran beli mengisi kembali sampai dua kali batas minimum.
                    </p>
                </div>
                {items.length > 0 && (
                    <div className="flex flex-wrap gap-2 print:hidden">
                        <button type="button" onClick={salin} className={btn}>
                            <ClipboardCopy className="h-4 w-4" /> Salin daftar
                        </button>
                        <button type="button" onClick={() => window.print()} className={btn}>
                            <Printer className="h-4 w-4" /> Cetak
                        </button>
                    </div>
                )}
            </div>

            {items.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-2xl border border-stone-200 bg-white py-16 text-center">
                    <CheckCircle2 className="h-9 w-9" />
                    <div className="text-lg font-bold">Semua stok masih di atas batas minimum</div>
                    <p className="text-sm text-stone-600">Belum ada yang perlu dibeli.</p>
                </div>
            ) : (
                <ul className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
                    {items.map((p) => (
                        <li key={p.id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto] sm:items-center md:p-5">
                            <div className="min-w-0">
                                <div className="text-base font-extrabold leading-snug">{p.name}</div>
                                <div className="font-mono text-xs text-stone-600">{p.sku}</div>
                            </div>
                            <dl className="grid grid-cols-3 gap-4 text-sm sm:gap-6 sm:text-right">
                                <div>
                                    <dt className="text-stone-600">Sisa</dt>
                                    <dd className={'font-extrabold tabular-nums ' + (p.stock === 0 ? 'text-rust' : '')}>
                                        {p.stock === 0 ? 'Habis' : `${num(p.stock)} ${p.unit}`}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-stone-600">Minimum</dt>
                                    <dd className="font-bold tabular-nums">{num(p.min_stock)} {p.unit}</dd>
                                </div>
                                <div>
                                    <dt className="text-stone-600">Saran beli</dt>
                                    <dd className="font-extrabold tabular-nums">{num(saran(p))} {p.unit}</dd>
                                </div>
                            </dl>
                        </li>
                    ))}
                </ul>
            )}

            <p className="text-sm text-stone-600 print:hidden">
                Batas minimum diatur per produk di halaman{' '}
                <Link href="/produk" className="font-bold underline underline-offset-4">Produk</Link>.
            </p>
        </div>
    );
}

Belanja.layout = (page) => <KasirLayout>{page}</KasirLayout>;
