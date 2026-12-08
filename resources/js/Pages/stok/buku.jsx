import { Head, router } from '@inertiajs/react';
import { Search, BookOpen, Sparkles, Filter } from 'lucide-react';
import { useState } from 'react';
import KasirLayout from '../../Layouts/KasirLayout';
import PeriodFilter from '../../Components/Filter/PeriodFilter';
import Pager from '../../Components/Filter/Pager';
import { num } from '../../lib/format';

const TYPES = {
    initial: ['Saldo Awal', 'bg-stone-100 text-stone-700 border border-stone-200'],
    sale: ['Terjual', 'bg-stone-100 text-ink border border-stone-300'],
    void: ['Dibatalkan', 'bg-rust/10 text-rust border border-rust/40'],
    purchase: ['Stok Masuk', 'bg-stone-100 text-ink border border-stone-300'],
    adjustment: ['Koreksi', 'bg-yolk/25 text-ink border border-yolk/50'],
    opname: ['Opname', 'bg-stone-100 text-ink border border-stone-300'],
};

export default function BukuStok({ movements, filters }) {
    const [q, setQ] = useState(filters.q ?? '');

    function go(extra = {}) {
        router.get(
            '/buku-stok',
            { mode: filters.period.mode, value: filters.period.value, q, type: filters.type, ...extra },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
            <Head title="Buku Stok Log" />

            {/* Banner Full Color Supreme */}
            <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white  md:p-8">
                <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-15 pointer-events-none">
                    <Sparkles className="h-64 w-64 " strokeWidth={1} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper">
                            <BookOpen className="h-3.5 w-3.5 text-yolk" />
                            <span>Audit Mutasi Gudang</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl flex items-center gap-2">
                            Buku Stok & Mutasi Barang 
                        </h1>
                        <p className="mt-1 text-xs md:text-sm text-paper font-medium">
                            Catatan seluruh perubahan inventaris toko. Menampilkan periode: <b className="text-white underline">{filters.period.label}</b>
                        </p>
                    </div>
                </div>
            </div>

            {/* Container Panel Utama dengan Glassmorphism */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6  space-y-6">
                {/* Filter & Pencarian */}
                <div className="space-y-4 border-b border-stone-200 pb-6">
                    <PeriodFilter path="/buku-stok" period={filters.period} extra={{ q, type: filters.type }} />

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="relative w-full sm:w-80">
                            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                            <input
                                className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-11 pr-4 text-sm font-bold text-ink shadow-sm outline-none transition focus:border-ink focus:ring-4 focus:ring-yolk/40 placeholder:text-stone-500 placeholder:font-normal"
                                placeholder="Cari nama produk atau SKU, lalu Enter..."
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && go()}
                            />
                        </div>
                        <div className="relative">
                            <select
                                value={filters.type}
                                onChange={(e) => go({ type: e.target.value })}
                                className="rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-stone-700 shadow-sm outline-none transition focus:border-ink focus:ring-4 focus:ring-yolk/40 cursor-pointer"
                            >
                                <option value="">Semua Jenis Mutasi</option>
                                {Object.entries(TYPES).map(([key, [label]]) => (
                                    <option key={key} value={key}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Tabel Data Mutasi Stok */}
                {movements.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-stone-500">
                        <BookOpen className="mx-auto mb-3 h-12 w-12 text-stone-400" />
                        <span className="font-bold text-stone-700 text-base">Tidak ada catatan pada filter ini</span>
                        <p className="text-xs text-stone-500 mt-1">Coba ubah rentang periode atau kata kunci pencarian.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead>
                                <tr className="border-b border-stone-200 text-xs font-bold text-stone-500">
                                    <th className="pb-3 px-3">Waktu Mutasi</th>
                                    <th className="pb-3 px-3">Produk / Barang</th>
                                    <th className="pb-3 px-3">Jenis Mutasi</th>
                                    <th className="pb-3 px-3 text-right">Perubahan Qty</th>
                                    <th className="pb-3 px-3 text-right">Stok Akhir</th>
                                    <th className="pb-3 px-3">Pelaku / Oleh</th>
                                    <th className="pb-3 px-3">Keterangan</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200 text-sm">
                                {movements.data.map((m) => {
                                    const [label, style] = TYPES[m.type] ?? [m.type, 'bg-stone-100 text-stone-600 border border-stone-200'];
                                    const unit = m.product?.unit ?? '';

                                    return (
                                        <tr key={m.id} className="transition-colors hover:bg-stone-100 group">
                                            <td className="py-3.5 px-3 text-xs font-semibold text-stone-500">
                                                {new Date(m.created_at).toLocaleString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </td>
                                            <td className="py-3.5 px-3">
                                                <div className="font-extrabold text-ink">{m.product?.name ?? '-'}</div>
                                                <div className="font-mono text-xs font-semibold text-ink">{m.product?.sku}</div>
                                            </td>
                                            <td className="py-3.5 px-3">
                                                <span className={'rounded-full px-3 py-1 text-xs font-extrabold ' + style}>{label}</span>
                                            </td>
                                            <td
                                                className={
                                                    'py-3.5 px-3 text-right font-extrabold ' +
                                                    (m.qty_change >= 0 ? 'text-ink' : 'text-rust')
                                                }
                                            >
                                                {m.qty_change >= 0 ? '+' : ''}
                                                {num(m.qty_change)} {unit}
                                            </td>
                                            <td className="py-3.5 px-3 text-right font-extrabold text-stone-700">
                                                {num(m.stock_after)} {unit}
                                            </td>
                                            <td className="py-3.5 px-3 text-xs font-bold text-stone-600">
                                                <span className="rounded-lg bg-stone-100 px-2 py-1">{m.user?.username ?? 'Sistem'}</span>
                                            </td>
                                            <td className="py-3.5 px-3 text-xs text-stone-500 leading-relaxed">
                                                <div>{m.reason ?? '-'}</div>
                                                {m.supplier && <div className="font-bold text-ink mt-0.5">Supplier: {m.supplier.name}</div>}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="border-t border-stone-200 pt-4">
                    <Pager paginator={movements} noun="catatan mutasi" />
                </div>
            </div>
        </div>
    );
}

BukuStok.layout = (page) => <KasirLayout>{page}</KasirLayout>;