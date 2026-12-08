import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { ArrowLeft, Printer, Banknote, QrCode, Landmark, ShoppingBag, Ban, Send, Sparkles, Calculator, ShieldCheck, Users } from 'lucide-react';
import KasirLayout from '../../Layouts/KasirLayout';
import { num, rp } from '../../lib/format';
import { useDialog } from '../../Components/Dialog';

const METHODS = [
    { key: 'tunai', label: 'Tunai', icon: Banknote, color: 'bg-stone-100 text-ink border border-stone-300' },
    { key: 'qris', label: 'QRIS', icon: QrCode, color: 'bg-stone-100 text-ink border border-stone-300' },
    { key: 'transfer', label: 'Transfer', icon: Landmark, color: 'bg-stone-100 text-ink border border-stone-300' },
    { key: 'marketplace', label: 'Marketplace', icon: ShoppingBag, color: 'bg-yolk/25 text-ink border border-yolk/50' },
];

const inputCls =
    'rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-ink outline-none transition focus:border-ink focus:bg-white focus:ring-4 focus:ring-yolk/40';

export default function Rekap({
    kind = 'toko',
    filters,
    byMethod,
    byCustomer = [],
    total,
    count,
    voided,
    perKasir = [],
    scopeLabel,
    canSubmit,
}) {
    const isGrosir = kind === 'grosir';
    const [f, setF] = useState(filters);
    const [modal, setModal] = useState('');
    const [fisik, setFisik] = useState('');
    const [note, setNote] = useState('');
    const [sending, setSending] = useState(false);
    const [err, setErr] = useState('');
    const dialog = useDialog(); 

    const tunai = byMethod.tunai?.total ?? 0;
    const showLaci = !isGrosir || tunai > 0;

    const seharusnya = Number(modal || 0) + tunai;
    const selisih = Number(fisik || 0) - seharusnya;
    const readyToSend = !sending && count > 0 && (showLaci ? fisik !== '' : true);

    async function kirim() {
        const ok = await dialog.confirm('Angka akan dikunci setelah dikirim.', {
            title: 'Kirim rekap setoran ke owner?', okText: 'Ya, kirim',
        });
        if (!ok) return;
        router.post(
            '/setoran',
            {
                kind,
                date: f.date,
                from: f.from,
                to: f.to,
                opening_cash: showLaci ? Number(modal || 0) : 0,
                counted_cash: showLaci ? Number(fisik || 0) : 0,
                note,
            },
            {
                onStart: () => { setSending(true); setErr(''); },
                onFinish: () => setSending(false),
                onError: (e) => setErr(Object.values(e)[0]),
            },
        );
    }

    function apply(next) {
        const v = { ...f, ...next };
        setF(v);
        router.get(isGrosir ? '/grosir/rekap' : '/riwayat/rekap', v, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    const title = isGrosir ? 'Rekap Grosir & Agen' : 'Rekap Shift & Tutup Toko';

    return (
        <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
            <Head title={title} />

            {/* Banner Full Color Supreme */}
            <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white  md:p-8 print:hidden">
                <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-15 pointer-events-none">
                    <Calculator className="h-64 w-64 animate-pulse" strokeWidth={1} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper">
                            <Sparkles className="h-3.5 w-3.5 text-yolk" />
                            <span>Pusat Rekap & Setoran Finansial</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl flex items-center gap-2">
                            {title} 
                        </h1>
                        <p className="mt-1 text-xs md:text-sm text-paper font-medium">
                            {isGrosir ? 'Total penjualan grosir untuk dilaporkan ke owner.' : 'Total penjualan untuk serah terima shift atau tutup toko harian.'}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={isGrosir ? '/grosir' : '/riwayat'}
                            className="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-5 py-3 text-xs font-extrabold text-white border border-white/20 shadow-sm transition-all hover:bg-white/25"
                        >
                            <ArrowLeft className="h-4 w-4" /> {isGrosir ? 'Kembali ke Grosir' : 'Kembali ke Riwayat'}
                        </Link>
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-2 rounded-2xl bg-yolk px-5 py-3 text-xs font-extrabold text-ink  transition-all hover:bg-yolk"
                        >
                            <Printer className="h-4 w-4" /> Cetak Rekap
                        </button>
                    </div>
                </div>
            </div>

            {/* Filter Periode */}
            <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-stone-200 bg-white p-5  print:hidden">
                <label className="text-xs font-bold text-stone-500">
                    Tanggal
                    <input type="date" value={f.date} onChange={(e) => e.target.value && apply({ date: e.target.value })} className={inputCls + ' mt-1.5 block'} />
                </label>
                <label className="text-xs font-bold text-stone-500">
                    Dari Jam
                    <input type="time" value={f.from} onChange={(e) => e.target.value && apply({ from: e.target.value })} className={inputCls + ' mt-1.5 block'} />
                </label>
                <label className="text-xs font-bold text-stone-500">
                    Sampai Jam
                    <input type="time" value={f.to} onChange={(e) => e.target.value && apply({ to: e.target.value })} className={inputCls + ' mt-1.5 block'} />
                </label>
                <div className="flex gap-2 pb-1">
                    <button
                        type="button"
                        onClick={() => apply({ from: '00:00', to: '23:59' })}
                        className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs font-extrabold text-stone-700 hover:bg-stone-100 hover:border-stone-300 hover:text-ink transition-colors"
                    >
                        Seharian Penuh
                    </button>
                </div>
            </div>

            {/* Judul Cetak */}
            <div className="hidden print:block pb-4 border-b border-stone-200">
                <h1 className="text-2xl font-extrabold">{title}</h1>
                <p className="text-sm font-bold text-stone-600 mt-1">{scopeLabel} · Tanggal: {f.date} · Pukul {f.from} s.d. {f.to}</p>
            </div>

            {/* Total Penjualan Utama */}
            <div className="rounded-2xl bg-ink p-6 md:p-8 text-white  print:bg-none print:text-black print:shadow-none print:border print:border-stone-300">
                <div className="text-xs font-bold text-paper print:text-stone-600">
                    Total Omset Penjualan · {scopeLabel} ({f.from} - {f.to})
                </div>
                <div className="mt-2 text-3xl md:text-4xl font-extrabold tracking-tight">{rp(total)}</div>
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper print:bg-stone-100 print:text-ink">
                    <span>{num(count)} transaksi sukses tercatat</span>
                </div>
            </div>

            {/* Grid Per Cara Bayar (4 Metode) */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {METHODS.map((m) => (
                    <div key={m.key} className="rounded-2xl border border-stone-200 bg-white p-5  ">
                        <div className={'inline-flex h-11 w-11 items-center justify-center rounded-2xl shadow-sm ' + m.color}>
                            <m.icon className="h-5 w-5" />
                        </div>
                        <div className="mt-3 text-xs font-bold text-stone-500">{m.label}</div>
                        <div className="mt-1 text-xl font-extrabold tracking-tight text-ink">{rp(byMethod[m.key]?.total ?? 0)}</div>
                        <div className="mt-1 text-xs font-bold text-stone-500">{num(byMethod[m.key]?.count ?? 0)} transaksi</div>
                    </div>
                ))}
            </div>

            {/* Peringatan Transaksi Batal */}
            {voided.count > 0 && (
                <div className="flex items-start gap-3 rounded-2xl bg-rust/10 border border-rust/40 p-5 text-sm font-bold text-rust shadow-sm">
                    <Ban className="mt-0.5 h-5 w-5 shrink-0 text-rust" />
                    <span className="leading-relaxed">
                        Terdapat <b>{voided.count} transaksi dibatalkan</b> senilai <b>{rp(voided.total)}</b> (tidak dihitung dalam omset bersih di atas). Pastikan fisik uang tunai transaksi batal sudah dikembalikan ke pelanggan apabila sebelumnya dibayar tunai.
                    </span>
                </div>
            )}

            {/* Rincian Per Pelanggan (Grosir) */}
            {isGrosir && byCustomer.length > 0 && (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-4">
                    <h2 className="text-base font-extrabold text-ink flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-ink">
                            <Users className="h-4 w-4" />
                        </div>
                        <span>Rincian Penjualan per Pelanggan / Agen</span>
                    </h2>
                    <ul className="divide-y divide-stone-200">
                        {byCustomer.map((c, i) => (
                            <li key={i} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                                <span className="font-extrabold text-ink">{c.name}</span>
                                <div className="text-right">
                                    <span className="text-xs font-bold text-stone-500 mr-3">{c.count} transaksi</span>
                                    <span className="font-extrabold text-ink">{rp(c.total)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Panel Hitung Uang Laci / Kasir */}
            {showLaci ? (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-6">
                    <div>
                        <h2 className="text-base font-extrabold text-ink flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-yolk/25 text-ink">
                                <Banknote className="h-4 w-4" />
                            </div>
                            <span>Perhitungan Fisik Kas / Uang di Laci</span>
                        </h2>
                        <p className="mt-1 text-xs md:text-sm text-stone-500 font-medium">Hanya transaksi tunai yang masuk ke dalam perhitungan fisik laci kasir.</p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-bold text-stone-500">Modal Awal Laci (Rp)</span>
                            <input
                                type="number"
                                min="0"
                                value={modal}
                                onChange={(e) => setModal(e.target.value)}
                                placeholder="0"
                                className={inputCls + ' w-full'}
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-bold text-stone-500">Uang Fisik di Laci Sekarang (Hasil Hitung)</span>
                            <input
                                type="number"
                                min="0"
                                value={fisik}
                                onChange={(e) => setFisik(e.target.value)}
                                placeholder="0"
                                className={inputCls + ' w-full'}
                            />
                        </label>
                    </div>

                    <div className="rounded-2xl bg-stone-50 p-4 border border-stone-200 space-y-2 text-sm font-bold">
                        <div className="flex justify-between text-stone-600">
                            <span>Modal Awal Laci</span>
                            <span>{rp(Number(modal || 0))}</span>
                        </div>
                        <div className="flex justify-between text-stone-600">
                            <span>+ Total Penjualan Tunai</span>
                            <span>{rp(tunai)}</span>
                        </div>
                        <div className="flex justify-between border-t border-dashed border-stone-200 pt-2 text-ink font-extrabold text-base">
                            <span>Seharusnya Ada di Laci</span>
                            <span className="text-ink">{rp(seharusnya)}</span>
                        </div>
                    </div>

                    {fisik !== '' && (
                        <div
                            className={
                                'flex items-center justify-between rounded-2xl px-5 py-4 font-extrabold text-sm shadow-sm ' +
                                (selisih === 0
                                    ? 'bg-stone-100 text-ink border border-stone-300'
                                    : selisih < 0
                                    ? 'bg-rust/10 text-rust border border-rust/40'
                                    : 'bg-yolk/25 text-ink border border-yolk/50')
                            }
                        >
                            <span className="">Status Kas: {selisih === 0 ? 'Sempurna (Cocok)' : selisih < 0 ? 'Selisih Kurang (Minus)' : 'Selisih Lebih (Plus)'}</span>
                            <span>{selisih === 0 ? rp(0) : rp(Math.abs(selisih))}</span>
                        </div>
                    )}
                </section>
            ) : (
                <div className="flex items-center gap-3 rounded-2xl bg-stone-100 border border-stone-300 p-5 text-sm font-bold text-ink shadow-sm">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-ink" />
                    <span>Tidak ada transaksi tunai pada periode ini, sehingga perhitungan fisik laci kasir dilewati.</span>
                </div>
            )}

            {/* Form Submit Kirim Setoran ke Owner */}
            {canSubmit && (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  print:hidden space-y-4">
                    <h2 className="text-base font-extrabold text-ink">Kirim Laporan Setoran</h2>
                    <input
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Catatan tambahan untuk owner (opsional)..."
                        className={inputCls + ' w-full'}
                    />
                    {err && <p className="text-xs font-extrabold text-rust">{err}</p>}
                    <button
                        type="button"
                        onClick={kirim}
                        disabled={!readyToSend}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-yolk py-4 text-sm font-extrabold text-ink  transition-all hover:bg-yolk disabled:opacity-40"
                    >
                        <Send className="h-5 w-5" /> {sending ? 'Mengirim Rekap...' : 'Kirim Laporan Setoran ke Owner'}
                    </button>
                </section>
            )}

            {/* Per Kasir (Tampilan Owner) */}
            {perKasir.length > 0 && (
                <section className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  space-y-4">
                    <h2 className="text-base font-extrabold text-ink flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-ink">
                            <Users className="h-4 w-4" />
                        </div>
                        <span>Kinerja Penjualan per Kasir</span>
                    </h2>
                    <ul className="divide-y divide-stone-200">
                        {perKasir.map((k) => (
                            <li key={k.username} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 font-extrabold text-stone-700">
                                        {k.username.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="font-extrabold text-ink">{k.username}</span>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs font-bold text-stone-500 mr-3">{k.count} transaksi</span>
                                    <span className="font-extrabold text-ink">{rp(k.total)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}

Rekap.layout = (page) => <KasirLayout>{page}</KasirLayout>;