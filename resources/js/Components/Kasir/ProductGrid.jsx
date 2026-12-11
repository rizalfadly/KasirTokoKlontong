import { Search, PackageX, CheckCircle2, TriangleAlert } from 'lucide-react';
import { num, rp } from '../../lib/format';
import ProductThumb from '../ProductThumb';

export default function ProductGrid({ products, cart, search, onSearch, onScan, scanMsg, onAdd, inputRef }) {
    return (
        <section className="space-y-4">
            {/* Pencarian & scanner barcode (scanner mengetik kode lalu menekan Enter) */}
            <div>
                <label htmlFor="kasir-search" className="sr-only">Cari produk atau scan barcode</label>
                <div className="relative">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" />
                    <input
                        id="kasir-search"
                        ref={inputRef}
                        type="search"
                        autoComplete="off"
                        autoFocus
                        className="h-14 w-full rounded-xl border-2 border-stone-300 bg-white pl-12 pr-4 text-base outline-none lg:h-12 lg:text-sm transition placeholder:text-stone-500 focus:border-ink focus:ring-4 focus:ring-yolk/40"
                        placeholder="Scan barcode atau ketik nama barang"
                        onKeyDown={onScan}
                        value={search}
                        onChange={(e) => onSearch(e.target.value)}
                    />
                </div>
                <div aria-live="polite">
                    {scanMsg && (
                        <div
                            className={
                                'mt-2.5 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ' +
                                (scanMsg.ok ? 'bg-yolk/25 text-ink' : 'bg-rust/10 text-rust')
                            }
                        >
                            {scanMsg.ok ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <TriangleAlert className="h-5 w-5 shrink-0" />}
                            <span>{scanMsg.text}</span>
                        </div>
                    )}
                </div>
            </div>

            {products.length === 0 && (
                <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-stone-300 py-14 text-center">
                    <PackageX className="mb-1 h-9 w-9 text-stone-400" />
                    <span className="text-lg font-bold">Produk tidak ditemukan</span>
                    <p className="text-sm text-stone-600">Coba kata kunci lain atau periksa kode barcode.</p>
                </div>
            )}

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {products.map((p) => {
                    const inCart = cart.find((i) => i.id === p.id)?.qty ?? 0;
                    const full = inCart >= p.stock;
                    const low = p.stock <= 10;
                    return (
                        <button
                            key={p.id}
                            type="button"
                            onClick={() => onAdd(p)}
                            disabled={full}
                            className={
                                'relative flex flex-col justify-between rounded-2xl border-2 bg-white p-3 text-left transition-colors ' +
                                (full
                                    ? 'cursor-not-allowed border-stone-200 opacity-50'
                                    : 'border-stone-200 hover:border-ink active:scale-[0.98]')
                            }
                        >
                            {inCart > 0 && (
                                <span className="absolute right-2 top-2 z-10 flex h-7 min-w-7 items-center justify-center rounded-full bg-ink px-2 text-sm font-extrabold text-yolk lg:h-6 lg:min-w-6 lg:text-xs">
                                    {num(inCart)}
                                </span>
                            )}

                            <div>
                                <div className="mb-2"><ProductThumb product={p} /></div>
                                <div className="line-clamp-2 text-base font-bold leading-snug lg:text-sm">{p.name}</div>
                            </div>

                            <div className="mt-3 border-t border-stone-200 pt-2.5">
                                <div className="text-lg font-extrabold tabular-nums lg:text-base">
                                    {rp(p.price)}
                                    <span className="text-sm font-medium text-stone-600 lg:text-xs"> / {p.unit}</span>
                                </div>
                                <div
                                    className={
                                        'mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-sm font-medium lg:text-xs ' +
                                        (low ? 'bg-yolk/30 text-ink' : 'bg-stone-100 text-stone-700')
                                    }
                                >
                                    {full ? 'Semua sudah di keranjang' : `Stok ${num(p.stock)} ${p.unit}`}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}