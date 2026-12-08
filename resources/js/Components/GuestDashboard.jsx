import { usePage, Head } from '@inertiajs/react';
import { useState } from 'react';
import { Package, Search, MapPin, MessageCircle, X } from 'lucide-react';
import { num } from '../lib/format';
import ProductThumb from './ProductThumb';

const PAGE = 25; // jumlah produk yang dimuat per tahap

const STATUS = {
    tersedia: { label: 'Tersedia', badge: 'bg-stone-100 text-ink border border-stone-300', card: 'border-stone-200' },
    menipis: { label: 'Menipis', badge: 'bg-yolk/30 text-ink border border-yolk/60', card: 'border-yolk/60 bg-yolk/10' },
    habis: { label: 'Habis', badge: 'bg-rust/10 text-rust border border-rust/40', card: 'border-stone-300 bg-stone-100 opacity-70' },
};

const statusOf = (stock) => (stock === 0 ? 'habis' : stock <= 10 ? 'menipis' : 'tersedia');

function sapaan() {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat pagi';
    if (h < 15) return 'Selamat siang';
    if (h < 19) return 'Selamat sore';
    return 'Selamat malam';
}

const waLink = (phone) => {
    const d = String(phone ?? '').replace(/\D/g, '');
    if (!d) return null;
    return 'https://wa.me/' + (d.startsWith('0') ? '62' + d.slice(1) : d);
};

// Empat penghitung dalam satu blok; tiap kotak berfungsi sebagai filter
function FilterStat({ label, value, active, alert, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={active}
            className={'p-5 text-left transition-colors ' + (active ? 'bg-ink' : 'bg-white hover:bg-stone-100')}
        >
            <div className={'text-sm ' + (active ? 'text-stone-300' : 'text-stone-700')}>{label}</div>
            <div className={'mt-1 text-2xl font-extrabold tracking-tight ' + (active ? 'text-yolk' : alert ? 'text-rust' : 'text-ink')}>{value}</div>
        </button>
    );
}

export default function GuestDashboard({ stockList }) {
    const { store, auth } = usePage().props;
    const user = auth?.user;
    const wa = waLink(store?.phone);

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('semua');
    const [limit, setLimit] = useState(PAGE);

    const counts = { tersedia: 0, menipis: 0, habis: 0 };
    stockList.forEach((p) => counts[statusOf(p.stock)]++);

    const q = search.trim().toLowerCase();
    const matched = stockList.filter(
        (p) => (filter === 'semua' || statusOf(p.stock) === filter) && p.name.toLowerCase().includes(q),
    );
    const shown = matched.slice(0, limit);

    function pick(key) {
        setFilter((cur) => (cur === key ? 'semua' : key));
        setLimit(PAGE);
    }

    // Menentukan sapaan dinamis berdasarkan status login user
    const greetingText = user 
        ? `${sapaan()}, ${user.name ?? 'Kasir'}` 
        : sapaan();

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
            <Head title="Ketersediaan stok" />

            <header className="rounded-2xl bg-[#1B2420] p-6 text-[#F6F6F2] md:p-8">
                <p className="text-sm text-stone-300">
                    {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
                <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{greetingText}</h1>
                <p className="mt-2 max-w-2xl text-base text-stone-200">
                    Stok diperbarui langsung dari kasir toko.{' '}
                    <b className="font-bold text-[#F5B82E]">{counts.tersedia + counts.menipis}</b> dari {stockList.length} produk siap dibeli hari ini.
                </p>

                {(store?.address || wa) && (
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        {wa && (
                            <a
                                href={wa}
                                target="_blank"
                                rel="noopener"
                                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#F5B82E] px-5 text-sm font-bold text-[#1B2420] transition-colors hover:bg-[#E8A91A]"
                            >
                                <MessageCircle className="h-5 w-5" /> Tanya stok lewat WhatsApp
                            </a>
                        )}
                        {store?.address && (
                            <span className="inline-flex items-center gap-2 text-sm text-stone-200">
                                <MapPin className="h-4 w-4 shrink-0 text-[#F5B82E]" />
                                <span className="line-clamp-2">{store.address}</span>
                            </span>
                        )}
                    </div>
                )}
            </header>

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 lg:grid-cols-4">
                <FilterStat label="Semua produk" value={stockList.length} active={filter === 'semua'} onClick={() => { setFilter('semua'); setLimit(PAGE); }} />
                <FilterStat label="Tersedia" value={counts.tersedia} active={filter === 'tersedia'} onClick={() => pick('tersedia')} />
                <FilterStat label="Stok menipis" value={counts.menipis} active={filter === 'menipis'} onClick={() => pick('menipis')} />
                <FilterStat label="Stok habis" value={counts.habis} alert={counts.habis > 0} active={filter === 'habis'} onClick={() => pick('habis')} />
            </div>

            <div className="relative w-full sm:max-w-md">
                <label htmlFor="cari-stok" className="sr-only">Cari produk</label>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" />
                <input
                    id="cari-stok"
                    type="text"
                    autoComplete="off"
                    className="h-14 w-full rounded-xl border-2 border-stone-300 bg-white pl-12 pr-12 text-base text-ink outline-none transition placeholder:text-stone-500 focus:border-ink focus:ring-4 focus:ring-yolk/40"
                    placeholder="Cari produk, misalnya telur atau beras"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setLimit(PAGE); }}
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => setSearch('')}
                        aria-label="Hapus pencarian"
                        className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-stone-600 transition-colors hover:bg-stone-100 hover:text-ink"
                    >
                        <X className="h-5 w-5" />
                    </button>
                )}
            </div>

            {matched.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-stone-300 py-16 text-center">
                    <Package className="mb-1 h-9 w-9 text-stone-400" />
                    <span className="text-lg font-bold">Produk tidak ditemukan</span>
                    <p className="text-sm text-stone-600">Coba kata kunci lain.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                        {shown.map((p) => {
                            const key = statusOf(p.stock);
                            const st = STATUS[key];
                            return (
                                <li key={p.id} className={'flex flex-col justify-between rounded-2xl border-2 bg-white p-4 ' + st.card}>
                                    <div>
                                        <div className="mb-3">
                                            <ProductThumb product={p} size="h-12 w-12" text="text-xl" />
                                        </div>
                                        <div className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug lg:min-h-0">{p.name}</div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-t border-stone-200 pt-3">
                                        <div>
                                            <span className={'text-2xl font-extrabold tabular-nums ' + (key === 'habis' ? 'text-stone-500' : 'text-ink')}>
                                                {num(p.stock)}
                                            </span>
                                            <span className="ml-1 text-sm font-medium text-stone-600">{p.unit}</span>
                                        </div>
                                        {/* Status hanya ditampilkan bila perlu perhatian; "Tersedia" cukup untuk pembaca layar */}
                                        {key === 'tersedia' ? (
                                            <span className="sr-only">Tersedia</span>
                                        ) : (
                                            <span className={'rounded-full px-2.5 py-0.5 text-sm font-bold ' + st.badge}>{st.label}</span>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="flex flex-col items-center gap-3 pt-2">
                        <p className="text-sm text-stone-600" aria-live="polite">
                            Menampilkan <b className="text-ink">{shown.length}</b> dari <b className="text-ink">{matched.length}</b> produk
                        </p>
                        {matched.length > shown.length && (
                            <button
                                type="button"
                                onClick={() => setLimit((l) => l + PAGE)}
                                className="min-h-12 rounded-xl border-2 border-stone-300 bg-white px-8 font-bold transition-colors hover:border-ink"
                            >
                                Tampilkan lebih banyak
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
