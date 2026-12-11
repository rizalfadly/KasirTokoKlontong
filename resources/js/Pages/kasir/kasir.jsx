import { Head, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import KasirLayout from '../../Layouts/KasirLayout';
import { useCart } from '../../Components/Kasir/useCart';
import ProductGrid from '../../Components/Kasir/ProductGrid';
import CartList from '../../Components/Kasir/CartList';
import PaymentPanel from '../../Components/Kasir/PaymentPanel';
import SuccessModal from '../../Components/Kasir/SuccessModal';

export default function Kasir({ products, decimalUnits = ['kilo', 'liter'] }) {
    const { cart, total, add, setQty, clear, isDec, stepOf, lineTotal } = useCart(decimalUnits);

    const [search, setSearch] = useState('');
    const [scanMsg, setScanMsg] = useState(null);
    const [paid, setPaid] = useState('');
    const [channel, setChannel] = useState('offline');
    const [method, setMethod] = useState('tunai');
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const [done, setDone] = useState(null);

    const scanRef = useRef(null);

    // Scanner mengetik angka: kalau fokus sedang tidak di kolom isian, kembalikan ke kolom scan
    useEffect(() => {
        const onKey = (e) => {
            const t = e.target;
            const typing =
                t instanceof HTMLElement &&
                (['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName) || t.isContentEditable);
            if (typing || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
            scanRef.current?.focus();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const effectiveMethod = channel === 'offline' ? method : 'marketplace';
    const needsCash = effectiveMethod === 'tunai';

    const q = search.trim().toLowerCase();
    const filtered = products.filter(
        (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.sku ?? '').toLowerCase().includes(q) ||
            (p.barcode ?? '').toLowerCase().includes(q),
    );

    const paidNum = needsCash ? Number(paid || 0) : total;
    const change = paidNum - total;
    const canPay = cart.length > 0 && paidNum >= total && !processing;

    function handleScan(e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();

        const code = search.trim().toLowerCase();
        if (!code) return;

        const hit = products.find(
            (p) => (p.barcode ?? '').toLowerCase() === code || (p.sku ?? '').toLowerCase() === code,
        );

        if (hit) {
            const inCart = cart.find((i) => i.id === hit.id)?.qty ?? 0;
            if (inCart >= hit.stock) {
                setScanMsg({ ok: false, text: `Stok ${hit.name} hanya ${hit.stock} ${hit.unit}, semuanya sudah di keranjang.` });
            } else {
                add(hit);
                const newQty = inCart === 0 ? 1 : inCart + stepOf(hit.unit);
                setScanMsg({ ok: true, text: `Ditambahkan: ${hit.name} (${newQty} ${hit.unit})` });
            }
            setSearch('');
        } else if (filtered.length === 0) {
            setScanMsg({ ok: false, text: `Kode "${search.trim()}" tidak ditemukan atau stok habis.` });
            setSearch('');
        }

        setTimeout(() => setScanMsg(null), 3000);
    }

    function checkout() {
        const snapshot = {
            total,
            paid: paidNum,
            change,
            count: cart.length,
            channel,
            method: effectiveMethod,
            needsCash,
        };
        router.post(
            '/kasir',
            {
                items: cart.map((i) => ({ product_id: i.id, qty: i.qty })),
                channel,
                payment_method: channel === 'offline' ? method : null,
                paid: needsCash ? paidNum : null,
            },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    clear();
                    setPaid('');
                    setChannel('offline');
                    setMethod('tunai');
                    setErrors({});
                    setDone(snapshot);
                },
                onError: (e) => setErrors(e),
            },
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 md:px-8">
            <Head title="Kasir" />

            <div>
                <h1 className="text-2xl font-extrabold tracking-tight lg:text-xl">Kasir</h1>
                <p className="text-sm text-stone-600">Scan barcode atau pilih produk untuk memulai transaksi.</p>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3 lg:gap-6">
                {/* Produk & pencarian */}
                <div className="order-2 rounded-2xl border border-stone-200 bg-white p-4 md:p-6 lg:order-1 lg:col-span-2">
                    <ProductGrid
                        inputRef={scanRef}
                        products={filtered}
                        cart={cart}
                        search={search}
                        onSearch={setSearch}
                        onScan={handleScan}
                        scanMsg={scanMsg}
                        onAdd={add}
                    />
                </div>

                {/* Keranjang + pembayaran: pembayaran selalu menempel di bawah */}
                <section className="order-1 flex max-h-[calc(100vh-3rem)] flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 md:p-5 lg:sticky lg:top-6 lg:order-2">
                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pr-1">
                        <CartList
                            cart={cart}
                            setQty={setQty}
                            onClear={clear}
                            isDec={isDec}
                            stepOf={stepOf}
                            lineTotal={lineTotal}
                        />
                    </div>

                    <div className="mt-3 shrink-0 border-t border-stone-200 pt-3">
                        <PaymentPanel
                            total={total}
                            count={cart.length}
                            channel={channel}
                            setChannel={setChannel}
                            method={method}
                            setMethod={setMethod}
                            effectiveMethod={effectiveMethod}
                            needsCash={needsCash}
                            paid={paid}
                            setPaid={setPaid}
                            change={change}
                            errors={errors}
                            processing={processing}
                            canPay={canPay}
                            onCheckout={checkout}
                        />
                    </div>
                </section>
            </div>

            <SuccessModal done={done} onClose={() => setDone(null)} />
        </div>
    );
}

Kasir.layout = (page) => <KasirLayout>{page}</KasirLayout>;