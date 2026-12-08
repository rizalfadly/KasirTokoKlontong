import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft, Banknote, QrCode, Landmark, ShoppingBag, Ban,
    CheckCircle2, Undo2, Printer, Pencil, Sparkles, ShieldCheck, Users, Calculator
} from 'lucide-react';
import KasirLayout from '../../Layouts/KasirLayout';
import { num, rp } from '../../lib/format';
import { useDialog } from '../../Components/Dialog';

const METHODS = [
    { key: 'tunai', label: 'Tunai', icon: Banknote, color: 'bg-stone-100 text-ink border border-stone-300' },
    { key: 'qris', label: 'QRIS', icon: QrCode, color: 'bg-stone-100 text-ink border border-stone-300' },
    { key: 'transfer', label: 'Transfer', icon: Landmark, color: 'bg-stone-100 text-ink border border-stone-300' },
    { key: 'marketplace', label: 'Marketplace', icon: ShoppingBag, color: 'bg-yolk/25 text-ink border border-yolk/50' },
];

const STATUS = {
    submitted: ['Menunggu Persetujuan Owner', 'bg-stone-100 text-ink border border-stone-300'],
    approved: ['Disetujui & Selesai', 'bg-stone-100 text-ink border border-stone-300'],
    rejected: ['Dikembalikan untuk Revisi', 'bg-yolk/25 text-ink border border-yolk/50'],
};

const fmt = (d) =>
    d ? new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-';

const fieldCls =
    'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-ink outline-none transition focus:border-ink focus:ring-4 focus:ring-yolk/40';

export default function SetoranDetail({ closing: c }) {
    const { auth, errors } = usePage().props;
    const isOwner = auth?.user?.role === 'owner';
    const isMine = auth?.user?.id === c.user_id;
    const isGrosir = c.kind === 'grosir';

    const [returning, setReturning] = useState(false);
    const [note, setNote] = useState('');
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({
        opening_cash: String(c.opening_cash),
        counted_cash: String(c.counted_cash),
        note: c.note ?? '',
    });

    const [label, style] = STATUS[c.status] ?? [c.status, 'bg-stone-100 text-stone-600 border border-stone-200'];
    const by = c.by_method ?? {};
    const customers = c.by_customer ?? [];
    const tunai = by.tunai?.total ?? 0;
    const showLaci = !isGrosir || tunai > 0;
    const d = c.difference;

    const jenis = isGrosir ? 'Grosir' : 'Shift';
    const pengirim = isGrosir ? 'Admin' : 'Kasir';
    const dialog = useDialog(); 

    function resubmit(e) {
        e.preventDefault();
        router.post(
            `/setoran/${c.id}/kirim-ulang`,
            {
                opening_cash: showLaci ? Number(form.opening_cash || 0) : 0,
                counted_cash: showLaci ? Number(form.counted_cash || 0) : 0,
                note: form.note,
            },
            { preserveScroll: true, onSuccess: () => setEditing(false) },
        );
    }

    async function approve() {
        const ok = await dialog.confirm(
            `Setujui setoran ${jenis.toLowerCase()} ini? Saldo akhir akan diverifikasi.`,
            { title: 'Setujui setoran', tone: 'success', okText: 'Ya, setujui' },
        );
        if (ok) router.post(`/setoran/${c.id}/setujui`, {}, { preserveScroll: true });
    }

    function giveBack(e) {
        e.preventDefault();
        router.post(`/setoran/${c.id}/kembalikan`, { review_note: note }, { preserveScroll: true, onSuccess: () => setReturning(false) });
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
            <Head title={`Setoran #${c.id}`} />

            {/* Banner Full Color Supreme */}
            <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white  md:p-8 print:hidden">
                <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-15 pointer-events-none">
                    <ShieldCheck className="h-64 w-64 animate-pulse" strokeWidth={1} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper">
                            <Sparkles className="h-3.5 w-3.5 text-yolk" />
                            <span>Verifikasi & Audit Setoran</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl flex flex-wrap items-center gap-3">
                            <span>Setoran {jenis} #{c.id}</span>
                            <span className={'rounded-full px-4 py-1 text-xs font-extrabold ' + style}>{label}</span>
                        </h1>
                        <p className="mt-1 text-xs md:text-sm text-paper font-medium">
                            {pengirim}: <b className="text-white">{c.user?.username ?? '-'}</b> · Periode: {fmt(c.period_start)} s.d. {fmt(c.period_end)}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/setoran"
                            className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-3 text-xs font-extrabold text-white border border-white/20 shadow-sm transition-all hover:bg-white/25"
                        >
                            <ArrowLeft className="h-4 w-4" /> Semua Setoran
                        </Link>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-3 text-xs font-extrabold text-white border border-white/20 shadow-sm transition-all hover:bg-white/25"
                        >
                            <Printer className="h-4 w-4 text-yolk" /> Cetak
                        </button>
                        {isMine && c.status === 'rejected' && (
                            <button
                                type="button"
                                onClick={() => setEditing(true)}
                                className="inline-flex items-center gap-2 rounded-2xl bg-yolk px-6 py-3 text-xs font-extrabold text-ink  transition-all hover:bg-yolk"
                            >
                                <Pencil className="h-4 w-4" /> Koreksi & Kirim Ulang
                            </button>
                        )}
                        {isOwner && c.status === 'submitted' && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setReturning(true)}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-3 text-xs font-extrabold text-white border border-white/20 shadow-sm transition-all hover:bg-white/25"
                                >
                                    <Undo2 className="h-4 w-4 text-yolk" /> Kembalikan
                                </button>
                                <button
                                    type="button"
                                    onClick={approve}
                                    className="inline-flex items-center gap-2 rounded-2xl bg-stone-300 px-6 py-3 text-xs font-extrabold text-ink  transition-all hover:bg-stone-300"
                                >
                                    <CheckCircle2 className="h-4 w-4" /> Setujui Setoran
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Error & Catatan Review */}
            {errors?.status && (
                <div className="flex items-center gap-3 rounded-2xl bg-rust/10 border border-rust/40 p-4 text-sm font-bold text-rust shadow-sm">
                    <Ban className="h-5 w-5 shrink-0 text-rust" />
                    <span>{errors.status}</span>
                </div>
            )}
            {c.status === 'rejected' && (
                <div className="flex items-start gap-3 rounded-2xl bg-yolk/25 border border-yolk/50 p-4 text-sm font-bold text-ink shadow-sm">
                    <Undo2 className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
                    <span>Dikembalikan oleh <b>{c.reviewer?.username ?? '-'}</b>: {c.review_note}</span>
                </div>
            )}
            {c.status === 'approved' && (
                <div className="flex items-start gap-3 rounded-2xl bg-stone-100 border border-stone-300 p-4 text-sm font-bold text-ink shadow-sm">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ink" />
                    <span>
                        Disetujui oleh <b>{c.reviewer?.username ?? '-'}</b> pada {fmt(c.reviewed_at)}.
                        {c.review_note ? ` Catatan: ${c.review_note}` : ''}
                    </span>
                </div>
            )}

            {/* Total Omset Utama */}
            <div className="rounded-2xl bg-ink p-6 md:p-8 text-white  print:bg-none print:text-black print:border">
                <div className="text-xs font-bold text-paper print:text-stone-600">
                    Total Penjualan {isGrosir ? 'Grosir' : 'Shift'} · #{c.id}
                </div>
                <div className="mt-2 text-3xl md:text-4xl font-extrabold tracking-tight">{rp(c.total)}</div>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper print:bg-stone-100 print:text-ink">
                    <span>{num(c.sales_count)} transaksi sukses tercatat</span>
                </div>
            </div>

            {/* Grid 4 Metode Pembayaran */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {METHODS.map((m) => (
                    <div key={m.key} className="rounded-2xl border border-stone-200 bg-white p-5  ">
                        <div className={'inline-flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm ' + m.color}>
                            <m.icon className="h-5 w-5" />
                        </div>
                        <div className="mt-3 text-xs font-bold text-stone-500">{m.label}</div>
                        <div className="mt-1 text-xl font-extrabold tracking-tight text-ink">{rp(by[m.key]?.total ?? 0)}</div>
                        <div className="mt-1 text-xs font-bold text-stone-500">{num(by[m.key]?.count ?? 0)} transaksi</div>
                    </div>
                ))}
            </div>

            {/* Peringatan Transaksi Batal */}
            {c.voided_count > 0 && (
                <div className="flex items-start gap-3 rounded-2xl bg-rust/10 border border-rust/40 p-5 text-sm font-bold text-rust shadow-sm">
                    <Ban className="mt-0.5 h-5 w-5 shrink-0 text-rust" />
                    <span>Terdapat <b>{c.voided_count} transaksi dibatalkan</b> senilai <b>{rp(c.voided_total)}</b> (tidak dihitung dalam omset bersih di atas).</span>
                </div>
            )}

            {/* Rincian Pelanggan Grosir */}
            {isGrosir && customers.length > 0 && (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-4">
                    <h2 className="text-base font-extrabold text-ink flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-ink">
                            <Users className="h-4 w-4" />
                        </div>
                        <span>Rincian Pembelian per Pelanggan / Agen</span>
                    </h2>
                    <ul className="divide-y divide-stone-200">
                        {customers.map((x, i) => (
                            <li key={i} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                                <span className="font-extrabold text-ink">{x.name}</span>
                                <div className="text-right">
                                    <span className="text-xs font-bold text-stone-500 mr-3">{x.count} transaksi</span>
                                    <span className="font-extrabold text-ink">{rp(x.total)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Panel Hitung Uang Laci */}
            {showLaci ? (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-6">
                    <div>
                        <h2 className="text-base font-extrabold text-ink flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-yolk/25 text-ink">
                                <Calculator className="h-4 w-4" />
                            </div>
                            <span>Rekonsiliasi Kas / Uang di Laci</span>
                        </h2>
                        <p className="mt-1 text-xs md:text-sm text-stone-500 font-medium">Perbandingan modal awal, penjualan tunai, dan hasil hitung fisik di laci.</p>
                    </div>

                    <div className="rounded-2xl bg-stone-50 p-5 border border-stone-200 space-y-2.5 text-sm font-bold">
                        <div className="flex justify-between text-stone-600">
                            <span>Modal Awal Laci</span>
                            <span>{rp(c.opening_cash)}</span>
                        </div>
                        <div className="flex justify-between text-stone-600">
                            <span>+ Penjualan Tunai</span>
                            <span>{rp(tunai)}</span>
                        </div>
                        <div className="flex justify-between border-t border-dashed border-stone-200 pt-2 text-ink font-extrabold text-base">
                            <span>Seharusnya Ada di Laci</span>
                            <span className="text-ink">{rp(c.expected_cash)}</span>
                        </div>
                        <div className="flex justify-between text-ink font-extrabold pt-1">
                            <span>Hitungan Fisik Laci</span>
                            <span>{rp(c.counted_cash)}</span>
                        </div>
                    </div>

                    <div
                        className={
                            'flex items-center justify-between rounded-2xl px-5 py-4 font-extrabold text-sm shadow-sm ' +
                            (d === 0
                                ? 'bg-stone-100 text-ink border border-stone-300'
                                : d < 0
                                ? 'bg-rust/10 text-rust border border-rust/40'
                                : 'bg-yolk/25 text-ink border border-yolk/50')
                        }
                    >
                        <span className="">Status Laci: {d === 0 ? 'Sempurna (Cocok)' : d < 0 ? 'Selisih Kurang (Minus)' : 'Selisih Lebih (Plus)'}</span>
                        <span>{rp(Math.abs(d))}</span>
                    </div>

                    {c.note && (
                        <p className="text-xs md:text-sm text-stone-600 font-medium pt-2 border-t border-stone-200">
                            💬 Catatan {pengirim.toLowerCase()}: {c.note}
                        </p>
                    )}
                </section>
            ) : (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-3">
                    <p className="text-sm font-bold text-stone-700">Tidak ada penjualan tunai pada periode ini, sehingga rekonsiliasi laci kasir dilewati.</p>
                    {c.note && (
                        <p className="text-xs md:text-sm text-stone-600 font-medium pt-2 border-t border-stone-200">
                            💬 Catatan {pengirim.toLowerCase()}: {c.note}
                        </p>
                    )}
                </section>
            )}

            {/* Modal Kembalikan oleh Owner */}
            {returning && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 print:hidden animate-in fade-in duration-200">
                    <form onSubmit={giveBack} className="w-full max-w-md space-y-5 rounded-2xl border border-white/80 bg-white p-6 md:p-8 animate-in zoom-in-95 duration-300">
                        <div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-yolk/25 text-ink shadow-sm mb-3">
                                <Undo2 className="h-6 w-6" />
                            </div>
                            <h2 className="text-lg font-extrabold text-ink">Kembalikan ke {pengirim}</h2>
                            <p className="mt-1 text-xs md:text-sm text-stone-500 leading-relaxed">
                                {pengirim} akan dapat merevisi dan mengirim ulang laporan setoran ini.
                            </p>
                        </div>
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-bold text-stone-600">Catatan Revisi *</span>
                            <textarea
                                rows={3}
                                autoFocus
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="mis. Selisih laci terlalu besar, mohon hitung ulang fisik uang tunai..."
                                className="w-full rounded-2xl border border-stone-200 bg-white p-3.5 text-sm font-bold text-ink outline-none transition focus:border-ink focus:ring-4 focus:ring-yolk/40 placeholder:text-stone-500 placeholder:font-normal"
                            />
                            {errors?.review_note && <span className="mt-1 block text-xs font-extrabold text-rust">{errors.review_note}</span>}
                        </label>
                        <div className="flex gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setReturning(false)}
                                className="flex-1 rounded-2xl border border-stone-200 bg-white py-3.5 text-sm font-bold text-stone-700 hover:bg-stone-100 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="flex-1 rounded-2xl bg-yolk py-3.5 text-sm font-extrabold text-ink  transition-all "
                            >
                                Kembalikan
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Koreksi oleh Kasir/Admin */}
            {editing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 print:hidden animate-in fade-in duration-200">
                    <form onSubmit={resubmit} className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl border border-white/80 bg-white animate-in zoom-in-95 duration-300">
                        <div className="p-6 md:p-8 pb-4 border-b border-stone-200">
                            <h2 className="text-lg font-extrabold text-ink flex items-center gap-2.5">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-yolk/25 text-ink">
                                    <Pencil className="h-5 w-5" />
                                </div>
                                <span>Koreksi & Kirim Ulang Setoran</span>
                            </h2>
                            <p className="mt-1.5 text-xs md:text-sm font-bold text-ink bg-yolk/25 p-3 rounded-2xl border border-yolk/50">
                                Catatan dari owner: {c.review_note}
                            </p>
                        </div>

                        <div className="flex-1 space-y-4 overflow-y-auto p-6 md:p-8">
                            {showLaci && (
                                <>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-bold text-stone-500">Modal Awal Laci (Rp)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.opening_cash}
                                            onChange={(e) => setForm({ ...form, opening_cash: e.target.value })}
                                            className={fieldCls}
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="mb-1.5 block text-xs font-bold text-stone-500">Uang di Laci (Hasil Hitung Fisik Ulang)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            value={form.counted_cash}
                                            onChange={(e) => setForm({ ...form, counted_cash: e.target.value })}
                                            className={fieldCls}
                                        />
                                    </label>
                                </>
                            )}
                            <label className="block">
                                <span className="mb-1.5 block text-xs font-bold text-stone-500">Catatan Koreksi (Opsional)</span>
                                <textarea
                                    rows={3}
                                    value={form.note}
                                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                                    placeholder="mis. Sudah dihitung ulang, selisih kas telah disesuaikan..."
                                    className={fieldCls}
                                />
                            </label>
                        </div>

                        <div className="flex gap-3 border-t border-stone-200 p-6 md:p-8 pt-4">
                            <button
                                type="button"
                                onClick={() => setEditing(false)}
                                className="flex-1 rounded-2xl border border-stone-200 bg-white py-3.5 text-sm font-bold text-stone-700 hover:bg-stone-100 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="flex-1 rounded-2xl bg-ink py-3.5 text-sm font-extrabold text-white  transition-all "
                            >
                                Kirim Ulang ke Owner
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

SetoranDetail.layout = (page) => <KasirLayout>{page}</KasirLayout>;