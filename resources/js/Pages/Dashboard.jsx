import { Head, Link, usePage } from '@inertiajs/react';
import KasirLayout from '../Layouts/KasirLayout';
import GuestDashboard from '../Components/GuestDashboard';
import { num } from '../lib/format';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

/* Palet: ink #1B2420, yolk #F5B82E, paper #F6F6F2, rust #B8321F */

// Daftar panjang hanya ditampilkan sampai batas ini; sisanya lewat tautan ke halaman lengkap.
const LIMIT = 25;

const rp = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

function sapaan() {
    const h = new Date().getHours();
    if (h < 11) return 'Selamat pagi';
    if (h < 15) return 'Selamat siang';
    if (h < 19) return 'Selamat sore';
    return 'Selamat malam';
}

// Transaksi lama tampil dengan tanggalnya, supaya tidak terbaca seperti transaksi hari ini
function formatWaktu(iso) {
    const d = new Date(iso);
    const hariIni = d.toDateString() === new Date().toDateString();
    const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    const tgl = hariIni ? 'Hari ini' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    return `${tgl}, ${jam} WIB`;
}

const focusRing = 'outline-none focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60';

function Stat({ label, value, alert }) {
    return (
        <div className="bg-white p-5">
            <div className="text-sm text-stone-600">{label}</div>
            <div className={`mt-1 text-2xl font-extrabold tracking-tight ${alert ? 'text-[#B8321F]' : ''}`}>{value}</div>
        </div>
    );
}

function Panel({ title, action, children, className = '' }) {
    return (
        <section className={`rounded-2xl border border-stone-200 bg-white p-5 md:p-6 ${className}`}>
            <div className="mb-5 flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

function PanelLink({ href, children }) {
    return (
        <Link href={href} className={`inline-flex items-center gap-1 rounded text-sm font-bold underline-offset-4 hover:underline ${focusRing}`}>
            {children} <ArrowUpRight className="h-4 w-4" />
        </Link>
    );
}

function Empty({ children }) {
    return <p className="py-8 text-center text-sm text-stone-500">{children}</p>;
}

export default function Dashboard({ stats, chart, topProducts, lowStock, recent, stockList = [] }) {
    const { auth } = usePage().props;
    if (!auth?.user || !stats) return <GuestDashboard stockList={stockList} />;

    const max = Math.max(...chart.map((c) => c.total), 1);
    const weekTotal = chart.reduce((s, c) => s + c.total, 0);
    const topMax = Math.max(...topProducts.map((p) => p.qty), 1);
    const lowShown = lowStock.slice(0, LIMIT);
    const recentShown = recent.slice(0, LIMIT);

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 md:p-8" style={{ fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" }}>
            <Head title="Dashboard" />

            {/* Sapaan + kas hari ini: tugas utama dashboard kasir */}
            <header className="flex flex-col gap-5 rounded-2xl bg-[#1B2420] p-6 text-[#F6F6F2] md:flex-row md:items-end md:justify-between md:p-8">
                <div>
                    <p className="text-sm text-stone-300">
                        {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
                        {sapaan()}, {auth.user.name ?? 'Kasir'}
                    </h1>
                </div>
                <div className="md:text-right">
                    <div className="text-sm text-stone-300">Kas hari ini</div>
                    <div className="text-3xl font-extrabold tracking-tight text-[#F5B82E]">{rp(stats.todaySales)}</div>
                </div>
            </header>

            {/* Empat angka dalam satu blok: garis pemisah menunjukkan mereka satu kelompok */}
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 lg:grid-cols-4">
                <Stat label="Rata-rata per nota" value={rp(stats.todayCount > 0 ? Math.round(stats.todaySales / stats.todayCount) : 0)} />
                <Stat label="Transaksi hari ini" value={`${num(stats.todayCount)} nota`} />
                <Stat label="Item terjual" value={`${num(stats.todayItems)} pcs`} />
                <Stat label="Stok menipis" value={`${num(stats.lowStockCount)} item`} alert={stats.lowStockCount > 0} />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <Panel
                    className="lg:col-span-2"
                    title="Penjualan 7 hari terakhir"
                    action={<span className="text-sm font-bold">{rp(weekTotal)}</span>}
                >
                    <div
                        role="img"
                        aria-label={`Grafik penjualan 7 hari terakhir, total ${rp(weekTotal)}`}
                        className="flex h-52 items-end gap-2 border-b border-stone-300 sm:gap-3"
                    >
                        {chart.map((c, i) => {
                            const today = i === chart.length - 1;
                            const h = (c.total / max) * 100;
                            return (
                                <div key={c.label} title={`${c.label}: ${rp(c.total)}`} className="flex h-full flex-1 items-end">
                                    <div
                                        className={`w-full rounded-t-md transition-[height] duration-500 ${today ? 'bg-[#F5B82E]' : 'bg-[#1B2420]/80 hover:bg-[#1B2420]'}`}
                                        style={{ height: `${Math.max(h, c.total > 0 ? 4 : 1)}%` }}
                                    />
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-2 flex gap-2 sm:gap-3">
                        {chart.map((c, i) => (
                            <span key={c.label} className={`flex-1 text-center text-xs ${i === chart.length - 1 ? 'font-bold' : 'text-stone-600'}`}>
                                {c.label}
                            </span>
                        ))}
                    </div>
                    {weekTotal === 0 && <p className="mt-3 text-sm text-stone-600">Belum ada penjualan dalam 7 hari terakhir.</p>}
                </Panel>

                <Panel title="Stok menipis" action={<PanelLink href="/belanja">Daftar belanja</PanelLink>}>
                    {lowShown.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 py-8 text-center">
                            <CheckCircle2 className="h-8 w-8 text-[#1B2420]" />
                            <span className="text-sm font-bold">Semua stok masih aman</span>
                        </div>
                    ) : (
                        <>
                            <ul className="max-h-72 space-y-4 overflow-y-auto pr-1">
                                {lowShown.map((p) => (
                                    <li key={p.id}>
                                        <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                                            <span className="truncate font-medium">{p.name}</span>
                                            <span className={`shrink-0 font-bold ${p.stock === 0 ? 'text-[#B8321F]' : ''}`}>
                                                {p.stock === 0 ? 'Habis' : `Sisa ${num(p.stock)} ${p.unit ?? ''}`}
                                            </span>
                                        </div>
                                        <div className="h-2 rounded-full bg-stone-200">
                                            <div
                                                className={`h-full rounded-full ${p.stock <= (p.min_stock || 10) * 0.3 ? 'bg-[#B8321F]' : 'bg-[#F5B82E]'}`}
                                                style={{ width: `${Math.min((p.stock / Math.max(p.min_stock || 10, 1)) * 100, 100)}%` }}
                                            />
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            {lowStock.length > LIMIT && (
                                <p className="mt-4 text-sm text-stone-600">
                                    dan {num(lowStock.length - LIMIT)} produk lainnya. <Link href="/produk" className="font-bold underline underline-offset-4">Lihat semua</Link>
                                </p>
                            )}
                        </>
                    )}
                </Panel>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Panel title="Produk terlaris, 30 hari">
                    {topProducts.length === 0 ? (
                        <Empty>Belum ada data penjualan produk.</Empty>
                    ) : (
                        <ol className="space-y-4">
                            {topProducts.map((p, i) => (
                                <li key={i}>
                                    <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                                        <span className="flex min-w-0 items-baseline gap-3">
                                            <span className="w-5 shrink-0 font-extrabold tabular-nums">{i + 1}</span>
                                            <span className="truncate font-medium">{p.name}</span>
                                        </span>
                                        <span className="shrink-0 font-bold tabular-nums">{num(p.qty)} terjual</span>
                                    </div>
                                    <div className="ml-8 h-2 rounded-full bg-stone-200">
                                        <div className="h-full rounded-full bg-[#1B2420]" style={{ width: `${(p.qty / topMax) * 100}%` }} />
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </Panel>

                <Panel title="Transaksi terbaru" action={<PanelLink href="/riwayat">Lihat semua</PanelLink>}>
                    {recentShown.length === 0 ? (
                        <Empty>Belum ada transaksi hari ini.</Empty>
                    ) : (
                        <ul className="max-h-96 divide-y divide-stone-200 overflow-y-auto">
                            {recentShown.map((s) => (
                                <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-bold">{s.invoice}</div>
                                        <div className="text-xs text-stone-600">
                                            {formatWaktu(s.created_at)}
                                        </div>
                                    </div>
                                    <div className="shrink-0 font-bold tabular-nums">{rp(s.total)}</div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
            </div>
        </div>
    );
}

Dashboard.layout = (page) => <KasirLayout>{page}</KasirLayout>;
