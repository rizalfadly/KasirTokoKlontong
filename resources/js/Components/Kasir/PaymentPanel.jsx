import { CheckCircle2, CreditCard, ChevronDown, LoaderCircle, TriangleAlert } from 'lucide-react';
import { rp } from '../../lib/format';
import { CHANNELS, METHODS, PAY_LABEL } from './constants';
import { useState } from 'react';

/* Palet: ink #1B2420, yolk #F5B82E, paper #F6F6F2, rust #B8321F */

const focusRing = 'outline-none focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60';
const selectCls =
    'h-11 w-full rounded-xl border-2 border-stone-300 bg-white px-3 text-sm font-medium outline-none focus:border-[#1B2420] focus:ring-4 focus:ring-[#F5B82E]/40';

export default function PaymentPanel({
    total, count, channel, setChannel, method, setMethod,
    effectiveMethod, needsCash, paid, setPaid, change,
    errors, processing, canPay, onCheckout, grosir = false,
}) {
    const [showOptions, setShowOptions] = useState(false);
    const quick = [
        { label: 'Uang pas', value: total },
        { label: '20rb', value: 20000 },
        { label: '50rb', value: 50000 },
        { label: '100rb', value: 100000 },
    ];

    const currentChannelLabel = CHANNELS.find((c) => c.key === channel)?.label ?? 'Offline';
    const currentMethodLabel = METHODS.find((m) => m.key === method)?.label ?? 'Tunai';
    const error = errors.items || errors.paid || errors.channel || errors.payment_method;
    const short = paid && change < 0;

    return (
        <div className="shrink-0 space-y-3 pt-1 text-[#1B2420]">
            {/* Total + ringkasan channel/metode (bisa diklik untuk mengubah) */}
            <div className="flex flex-col gap-2 rounded-2xl bg-[#1B2420] px-4 py-3 text-[#F6F6F2] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                <div>
                    <div className="whitespace-nowrap text-sm text-stone-300">Total ({count} item)</div>
                    <div className="text-2xl font-extrabold tracking-tight text-[#F5B82E] lg:text-xl">{rp(total)}</div>
                </div>
                <button
                    type="button"
                    onClick={() => setShowOptions((s) => !s)}
                    aria-expanded={showOptions}
                    aria-controls="payment-options"
                    className={`flex min-h-10 items-center justify-between gap-1.5 rounded-xl bg-white/10 px-3 text-sm font-bold lg:min-h-9 lg:text-xs transition hover:bg-white/20 ${focusRing}`}
                >
                    {currentChannelLabel}, {currentMethodLabel}
                    <ChevronDown className={`h-4 w-4 transition-transform ${showOptions ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {showOptions && (
                <div id="payment-options" className="grid grid-cols-2 gap-3 rounded-2xl border border-stone-200 bg-white p-3">
                    <div className="space-y-1">
                        <label htmlFor="pay-channel" className="block text-sm font-bold">Asal penjualan</label>
                        <select id="pay-channel" value={channel} onChange={(e) => setChannel(e.target.value)} className={selectCls}>
                            {CHANNELS.map((c) => (
                                <option key={c.key} value={c.key}>{c.label}</option>
                            ))}
                        </select>
                    </div>
                    {(channel === 'offline' || grosir) && (
                        <div className="space-y-1">
                            <label htmlFor="pay-method" className="block text-sm font-bold">Metode bayar</label>
                            <select id="pay-method" value={method} onChange={(e) => setMethod(e.target.value)} className={selectCls}>
                                {METHODS.map((m) => (
                                    <option key={m.key} value={m.key}>{m.label}</option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>
            )}

            {needsCash ? (
                <div className="space-y-3 rounded-2xl border border-stone-200 bg-white p-3">
                    <div className="flex items-end gap-3">
                        <div className="flex-1 space-y-1">
                            <label htmlFor="pay-paid" className="block text-sm font-bold">Uang diterima</label>
                            <div className="relative">
                                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-stone-500">Rp</span>
                                <input
                                    id="pay-paid"
                                    type="number"
                                    inputMode="numeric"
                                    min="0"
                                    autoComplete="off"
                                    placeholder="0"
                                    value={paid}
                                    onChange={(e) => setPaid(e.target.value)}
                                    aria-invalid={!!errors.paid}
                                    className="h-12 w-full rounded-xl border-2 border-stone-300 bg-white pl-10 pr-3 text-lg font-extrabold tabular-nums lg:h-10 lg:text-base outline-none focus:border-[#1B2420] focus:ring-4 focus:ring-[#F5B82E]/40"
                                />
                            </div>
                        </div>
                        <div className="w-32 text-right" aria-live="polite">
                            <div className="text-sm text-stone-600">{short ? 'Kurang' : 'Kembali'}</div>
                            <div className={`text-lg font-extrabold tabular-nums lg:text-base ${short ? 'text-[#B8321F]' : ''}`}>
                                {paid ? rp(Math.abs(change)) : 'Rp 0'}
                            </div>
                        </div>
                    </div>

                    {count > 0 && (
                        <div className="grid grid-cols-2 gap-2 min-[400px]:grid-cols-4">
                            {quick.map((q) => {
                                const active = paid === String(q.value);
                                return (
                                    <button
                                        key={q.label}
                                        type="button"
                                        onClick={() => setPaid(String(q.value))}
                                        aria-pressed={active}
                                        className={`min-h-11 whitespace-nowrap rounded-xl border-2 px-1 text-sm font-bold transition lg:min-h-9 lg:text-xs ${focusRing} ${
                                            active
                                                ? 'border-[#1B2420] bg-[#1B2420] text-[#F6F6F2]'
                                                : 'border-stone-300 bg-white hover:border-[#1B2420]'
                                        }`}
                                    >
                                        {q.label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex items-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm">
                    <CreditCard className="h-5 w-5 shrink-0" />
                    <span>
                        Bayar lewat <b>{PAY_LABEL[effectiveMethod]}</b> sebesar <b>{rp(total)}</b>.
                    </span>
                </div>
            )}

            {error && (
                <p role="alert" className="flex items-start gap-1.5 text-sm font-medium text-[#B8321F]">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </p>
            )}

            <button
                type="button"
                onClick={onCheckout}
                disabled={!canPay}
                className={`flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#F5B82E] text-base font-bold text-[#1B2420] lg:h-12 lg:text-sm transition hover:bg-[#E8A91A] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500 ${focusRing}`}
            >
                {processing ? (
                    <>
                        <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" />
                        Memproses...
                    </>
                ) : (
                    <>
                        <CheckCircle2 className="h-5 w-5" />
                        Bayar {rp(total)}
                    </>
                )}
            </button>
        </div>
    );
}
