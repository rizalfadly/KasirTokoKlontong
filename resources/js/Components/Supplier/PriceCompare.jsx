import { useState } from 'react';
import { rp } from '../../lib/format';
import { TYPE_LABEL, TYPE_STYLE } from './constants';
import { Search, TrendingDown, Award, Package, ArrowUpRight } from 'lucide-react';

export default function PriceCompare({ suppliers }) {
    const [q, setQ] = useState('');

    // Kelompokkan harga per produk (hanya supplier aktif)
    const map = new Map();
    suppliers
        .filter((s) => s.is_active)
        .forEach((s) =>
            s.prices.forEach((p) => {
                if (!map.has(p.product_id)) map.set(p.product_id, { product: p.product, offers: [] });
                map.get(p.product_id).offers.push({ supplier: s, price: p.price });
            }),
        );

    const query = q.trim().toLowerCase();
    const rows = [...map.values()]
        .map((r) => ({ ...r, offers: [...r.offers].sort((a, b) => a.price - b.price) }))
        .filter(
            (r) =>
                !query ||
                (r.product?.name ?? '').toLowerCase().includes(query) ||
                (r.product?.sku ?? '').toLowerCase().includes(query),
        )
        .sort((a, b) => (a.product?.name ?? '').localeCompare(b.product?.name ?? ''));

    return (
        <div className="space-y-6">
            {/* Kolom Pencarian Produk */}
            <div className="relative w-full sm:w-80">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                <input
                    className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-11 pr-4 text-xs font-bold text-ink shadow-sm outline-none transition focus:border-ink focus:bg-white focus:ring-4 focus:ring-yolk/40 placeholder:font-normal placeholder:text-stone-500"
                    placeholder="Cari produk atau SKU..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
            </div>

            {rows.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-white/70 py-16 text-center text-stone-500 ">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 mb-3 text-stone-400 ">
                        <Package className="h-8 w-8" />
                    </div>
                    <span className="font-bold text-stone-700 text-base">Belum ada perbandingan harga</span>
                    <p className="text-xs text-stone-500 mt-1 max-w-xs">Catat harga penawaran produk pada menu detail masing-masing supplier.</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {rows.map((r) => {
                        const min = r.offers[0].price;

                        return (
                            <div key={r.product?.id} className="group rounded-2xl border border-white/80 bg-white p-5  transition-all duration-300 ">
                                <div className="flex items-start justify-between gap-2 border-b border-stone-200 pb-3 mb-3">
                                    <div>
                                        <div className="text-base font-extrabold text-ink group-hover:text-ink transition-colors">{r.product?.name}</div>
                                        <div className="mt-0.5 font-mono text-xs font-bold text-stone-500">
                                            SKU: {r.product?.sku || '-'} &bull; Satuan: <span className="text-stone-600">{r.product?.unit}</span>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-extrabold text-ink border border-stone-300">
                                        {r.offers.length} Supplier Menawarkan
                                    </span>
                                </div>

                                <ul className="space-y-2.5">
                                    {r.offers.map((o) => {
                                        const cheapest = r.offers.length > 1 && o.price === min;
                                        const diff = o.price - min;

                                        return (
                                            <li
                                                key={o.supplier.id}
                                                className={
                                                    'flex items-center justify-between gap-3 rounded-2xl px-4 py-3 transition-all ' +
                                                    (cheapest ? 'bg-stone-100 border border-stone-300 shadow-sm' : 'bg-stone-50/80 border border-stone-200')
                                                }
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="truncate text-xs font-extrabold text-ink">{o.supplier.name}</div>
                                                    <div className="mt-1">
                                                        <span className={'rounded-full px-2.5 py-0.5 text-xs font-extrabold ' + TYPE_STYLE[o.supplier.type]}>
                                                            {TYPE_LABEL[o.supplier.type]}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <div className="text-sm font-extrabold text-ink">{rp(o.price)}</div>
                                                    {cheapest ? (
                                                        <div className="mt-0.5 inline-flex items-center gap-1 text-xs font-extrabold text-ink bg-stone-100 px-2 py-0.5 rounded-md">
                                                            <Award className="h-3 w-3" /> Termurah
                                                        </div>
                                                    ) : (
                                                        diff > 0 && (
                                                            <div className="mt-0.5 text-xs font-bold text-rust">
                                                                +{rp(diff)} dari termurah
                                                        </div>
                                                        )
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}