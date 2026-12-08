import { Head, Link, router, useForm } from '@inertiajs/react';
import KasirLayout from '../../Layouts/KasirLayout';
import PeriodFilter from '../../Components/Filter/PeriodFilter';
import Pager from '../../Components/Filter/Pager';
import { ClipboardList, PlusCircle, Sparkles, ShieldAlert, ArrowRight, ClipboardCheck } from 'lucide-react';

const rp = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const STATUS = {
    draft: ['Sedang Dihitung', 'bg-yolk/25 text-ink border border-yolk/50'],
    submitted: ['Menunggu Persetujuan', 'bg-stone-100 text-ink border border-stone-300'],
    approved: ['Disetujui', 'bg-stone-100 text-ink border border-stone-300'],
};

const inputClass =
    'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-ink outline-none transition focus:border-ink focus:bg-white focus:ring-4 focus:ring-yolk/40 placeholder:text-stone-500 placeholder:font-normal';

export default function Opname({ opnames, pending, filters }) {
    const form = useForm({ sku_prefix: '', note: '' });

    function submit(e) {
        e.preventDefault();
        form.post('/opname');
    }

    function setStatus(status) {
        router.get(
            '/opname',
            { mode: filters.period.mode, value: filters.period.value, status },
            { preserveScroll: true, preserveState: true, replace: true },
        );
    }

    const chip = (active) =>
        'rounded-2xl px-5 py-2.5 text-xs font-extrabold transition-all ' +
        (active ? 'bg-ink text-white  scale-105' : 'bg-white text-stone-600 hover:bg-stone-50 border border-stone-200');

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
            <Head title="Stok Opname Gudang" />

            {/* Banner Full Color Supreme */}
            <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white  md:p-8">
                <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-15 pointer-events-none">
                    <ClipboardList className="h-64 w-64 animate-pulse" strokeWidth={1} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper">
                            <Sparkles className="h-3.5 w-3.5 text-yolk" />
                            <span>Audit & Inventaris Toko</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl flex items-center gap-2">
                            Stok Opname Gudang
                        </h1>
                        <p className="mt-1 text-xs md:text-sm text-paper font-medium">
                            Hitung stok fisik, cocokkan dengan sistem, lalu ajukan persetujuan owner.
                        </p>
                    </div>
                </div>
            </div>

            {/* Alert Pending */}
            {pending > 0 && (
                <div className="flex items-center gap-3 rounded-2xl bg-stone-100 border border-stone-300 p-4 text-sm font-bold text-ink shadow-sm">
                    <ShieldAlert className="h-5 w-5 shrink-0 text-ink" />
                    <span>Ada <b>{pending} opname</b> yang sedang menunggu verifikasi dan persetujuan dari owner.</span>
                </div>
            )}

            {/* Form Mulai Opname Baru */}
            <form onSubmit={submit} className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  ">
                <h2 className="mb-6 flex items-center gap-2.5 text-base font-extrabold text-ink">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-100 text-ink shadow-sm">
                        <PlusCircle className="h-5 w-5" />
                    </div>
                    <span>Mulai Sesi Opname Baru</span>
                </h2>
                <div className="grid gap-5 md:grid-cols-3">
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-bold text-stone-500">Cakupan (Awalan SKU)</span>
                        <input
                            className={inputClass}
                            placeholder="Kosongkan untuk semua produk"
                            autoCapitalize="characters"
                            autoComplete="off"
                            value={form.data.sku_prefix}
                            onChange={(e) => form.setData('sku_prefix', e.target.value)}
                        />
                        <span className="mt-1 block text-xs font-medium text-stone-500">
                            Contoh: isi <b>TLR</b> untuk menghitung produk telur saja.
                        </span>
                        {form.errors.sku_prefix && <span className="mt-1 block text-xs font-extrabold text-rust">{form.errors.sku_prefix}</span>}
                    </label>
                    <label className="block md:col-span-2">
                        <span className="mb-1.5 block text-xs font-bold text-stone-500">Catatan Sesi (Opsional)</span>
                        <input
                            className={inputClass}
                            placeholder="mis. Opname Rutin Akhir Bulan"
                            autoComplete="off"
                            value={form.data.note}
                            onChange={(e) => form.setData('note', e.target.value)}
                        />
                        {form.errors.note && <span className="mt-1 block text-xs font-extrabold text-rust">{form.errors.note}</span>}
                    </label>
                </div>
                <div className="mt-6 pt-4 border-t border-stone-200 flex justify-end">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="flex items-center gap-2 rounded-2xl bg-ink px-8 py-3.5 text-sm font-extrabold text-white  transition-all disabled:opacity-50"
                    >
                        <ClipboardCheck className="h-5 w-5 text-yolk" />
                        <span>{form.processing ? 'Menyiapkan Sesi...' : 'Mulai Opname Sekarang'}</span>
                    </button>
                </div>
            </form>

            {/* Riwayat Opname */}
            <div className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-6">
                <div className="space-y-4 border-b border-stone-200 pb-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-lg font-extrabold text-ink">Riwayat Sesi Opname</h2>
                        <span className="text-xs font-bold text-stone-500">Menampilkan: {filters.period.label}</span>
                    </div>

                    <PeriodFilter path="/opname" period={filters.period} extra={{ status: filters.status }} />

                    <div className="flex flex-wrap gap-2 pt-1">
                        <button type="button" onClick={() => setStatus('')} className={chip(!filters.status)}>
                            Semua Status
                        </button>
                        {Object.entries(STATUS).map(([key, [label]]) => (
                            <button key={key} type="button" onClick={() => setStatus(key)} className={chip(filters.status === key)}>
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {opnames.data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-stone-500">
                        <ClipboardList className="mx-auto h-12 w-12 text-stone-400 mb-3" />
                        <span className="font-bold text-stone-700 text-base">Tidak ada riwayat opname pada periode ini</span>
                        <p className="text-xs text-stone-500 mt-1">Mulai sesi opname baru menggunakan form di atas.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-b border-stone-200 text-xs font-bold text-stone-500">
                                    <th className="pb-3 px-3">Kode Opname</th>
                                    <th className="pb-3 px-3">Tanggal Dibuat</th>
                                    <th className="pb-3 px-3">Cakupan SKU</th>
                                    <th className="pb-3 px-3">Pembuat</th>
                                    <th className="pb-3 px-3">Status</th>
                                    <th className="pb-3 px-3 text-right">Total Produk</th>
                                    <th className="pb-3 px-3 text-right">Nilai Selisih Net</th>
                                    <th className="pb-3 px-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200 text-sm">
                                {opnames.data.map((o) => {
                                    const [label, style] = STATUS[o.status] ?? [o.status, 'bg-stone-100 text-stone-600 border border-stone-200'];

                                    return (
                                        <tr key={o.id} className="transition-colors hover:bg-stone-100 group">
                                            <td className="py-4 px-3 font-mono font-extrabold text-ink">{o.code}</td>
                                            <td className="py-4 px-3 text-xs font-bold text-stone-500">
                                                {new Date(o.created_at).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="py-4 px-3 font-semibold text-stone-700">{o.sku_prefix ? `SKU ${o.sku_prefix}*` : 'Semua Produk'}</td>
                                            <td className="py-4 px-3 text-xs font-bold text-stone-600">
                                                <span className="rounded-lg bg-stone-100 px-2.5 py-1">{o.creator ?? '-'}</span>
                                            </td>
                                            <td className="py-4 px-3">
                                                <span className={'rounded-full px-3 py-1 text-xs font-extrabold ' + style}>{label}</span>
                                            </td>
                                            <td className="py-4 px-3 text-right font-extrabold text-stone-700">{o.items_count} produk</td>
                                            <td
                                                className={
                                                    'py-4 px-3 text-right font-extrabold ' +
                                                    (o.net < 0 ? 'text-rust' : o.net > 0 ? 'text-ink' : 'text-stone-500')
                                                }
                                            >
                                                {o.net > 0 ? '+' : ''}
                                                {rp(o.net)}
                                            </td>
                                            <td className="py-4 px-3 text-right">
                                                <Link
                                                    href={`/opname/${o.id}`}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-stone-100 px-3.5 py-2 text-xs font-bold text-ink hover:bg-stone-100 transition-colors"
                                                >
                                                    Buka <ArrowRight className="h-3.5 w-3.5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="border-t border-stone-200 pt-4">
                    <Pager paginator={opnames} noun="sesi opname" />
                </div>
            </div>
        </div>
    );
}

Opname.layout = (page) => <KasirLayout>{page}</KasirLayout>;