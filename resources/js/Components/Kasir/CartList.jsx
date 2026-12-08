import { useState } from 'react';
import { ShoppingBasket, Trash2, Plus, Minus, Sparkles } from 'lucide-react';
import { rp, num, round3 } from '../../lib/format';

const stepBtn =
    'flex h-10 w-10 items-center justify-center rounded-xl border-2 lg:h-8 lg:w-8 border-stone-300 bg-white text-ink transition-colors hover:border-ink';

export default function CartList({ cart, orders, setQty, onClear, isDec, stepOf, lineTotal, unitPrice, quotas, grosir }) {
    const [tick, setTick] = useState(0);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-stone-200 pb-3">
                <h2 className="flex items-center gap-2 text-lg font-bold lg:text-base">
                    Keranjang
                    <span className="min-w-6 rounded-full bg-ink px-2 py-0.5 text-center text-sm font-bold text-yolk">{cart.length}</span>
                </h2>
                {cart.length > 0 && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-rust lg:min-h-8 lg:text-xs transition-colors hover:bg-rust/10"
                    >
                        <Trash2 className="h-4 w-4" /> Kosongkan
                    </button>
                )}
            </div>

            {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-1 py-8 text-center">
                    <ShoppingBasket className="mb-1 h-8 w-8 text-stone-400" />
                    <span className="font-bold">Keranjang masih kosong</span>
                    <p className="max-w-[200px] text-sm text-stone-600">Pilih atau scan produk untuk memulai.</p>
                </div>
            ) : (
                <ul className="max-h-[48vh] space-y-2.5 overflow-y-auto pr-1">
                    {cart.map((i) => (
                        <li key={i.id} className="rounded-xl border border-stone-200 bg-white p-3">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-base font-bold lg:text-sm">{i.name}</div>
                                    <div className="text-sm lg:text-xs text-stone-600">
                                        {rp(unitPrice ? unitPrice(i) : i.price)} / {i.unit}
                                    </div>

                                    {grosir && i.wholesale_price != null && i.qty < Number(i.wholesale_min_qty) && (
                                        <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-yolk/25 px-2 py-1 text-sm font-medium lg:text-xs">
                                            <Sparkles className="h-3.5 w-3.5 shrink-0" />
                                            <span>Tambah {num(round3(Number(i.wholesale_min_qty) - i.qty))} {i.unit} lagi untuk harga grosir</span>
                                        </div>
                                    )}

                                    {quotas?.[i.id] !== undefined && (
                                        <div className={'mt-1 text-sm lg:text-xs ' + (i.qty > quotas[i.id] ? 'font-bold text-rust' : 'text-stone-600')}>
                                            Sisa jatah: {num(quotas[i.id])} {i.unit}
                                        </div>
                                    )}

                                    {orders?.[i.id] !== undefined && (
                                        <div className={'mt-1 text-sm lg:text-xs ' + (orders[i.id] === 0 ? 'font-bold text-rust' : 'text-stone-600')}>
                                            Sisa kesempatan beli: {orders[i.id]}x
                                        </div>
                                    )}
                                </div>
                                <div className="shrink-0 text-base font-extrabold tabular-nums lg:text-sm">{rp(lineTotal(i))}</div>
                            </div>

                            <div className="mt-3 flex items-center gap-2 border-t border-stone-200 pt-3 lg:mt-2 lg:pt-2">
                                <button
                                    type="button"
                                    aria-label={`Kurangi ${i.name}`}
                                    onClick={() => setQty(i.id, round3(i.qty - stepOf(i.unit)))}
                                    className={stepBtn}
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <input
                                    key={`${i.id}-${i.qty}-${tick}`}
                                    type="number"
                                    inputMode={isDec(i.unit) ? 'decimal' : 'numeric'}
                                    min="0"
                                    step={isDec(i.unit) ? '0.001' : '1'}
                                    defaultValue={i.qty}
                                    aria-label={`Jumlah ${i.name}`}
                                    onBlur={(e) => {
                                        setQty(i.id, e.target.value);
                                        setTick((t) => t + 1);
                                    }}
                                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                                    className="h-10 w-20 rounded-xl border-2 border-stone-300 bg-white px-1 text-center text-base font-extrabold lg:h-8 lg:w-16 lg:text-sm tabular-nums outline-none focus:border-ink focus:ring-4 focus:ring-yolk/40"
                                />
                                <button
                                    type="button"
                                    aria-label={`Tambah ${i.name}`}
                                    onClick={() => setQty(i.id, round3(i.qty + stepOf(i.unit)))}
                                    className={stepBtn}
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                                <span className="ml-1 text-sm font-medium text-stone-600 lg:text-xs">{i.unit}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
