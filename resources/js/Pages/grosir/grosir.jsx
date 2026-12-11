import { Head, router, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { ClipboardList, UserPlus, ShoppingCart } from 'lucide-react';
import KasirLayout from '../../Layouts/KasirLayout';
import { useCart } from '../../Components/Kasir/useCart';
import ProductGrid from '../../Components/Kasir/ProductGrid';
import CartList from '../../Components/Kasir/CartList';
import PaymentPanel from '../../Components/Kasir/PaymentPanel';
import SuccessModal from '../../Components/Kasir/SuccessModal';

const box = 'h-12 w-full rounded-xl border-2 border-stone-300 bg-white px-3 text-base text-ink outline-none transition placeholder:text-stone-500 focus:border-ink focus:ring-4 focus:ring-yolk/40';
const linkBtn = 'inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-4 text-sm font-bold text-ink transition-colors hover:border-ink';

export default function Grosir({ products, customers, quotas = {}, orders = {}, decimalUnits = ['kilo', 'liter'] }) {
    const { cart, total, add, setQty, clear, isDec, stepOf, lineTotal, unitPrice } = useCart(decimalUnits, true);

    const [search, setSearch] = useState('');
    const [scanMsg, setScanMsg] = useState(null);
    const [paid, setPaid] = useState('');
    const [method, setMethod] = useState('transfer');
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);
    const [done, setDone] = useState(null);
    const [customerId, setCustomerId] = useState('');
    const [newC, setNewC] = useState(null);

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

    const needsCash = method === 'tunai';
    const q = search.trim().toLowerCase();
    const filtered = products.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.sku ?? '').toLowerCase().includes(q) || (p.barcode ?? '').toLowerCase().includes(q),
    );

    const paidNum = needsCash ? Number(paid || 0) : total;
    const change = paidNum - total;
    const canPay = cart.length > 0 && customerId !== '' && paidNum >= total && !processing;

    function pick(id) {
        setCustomerId(String(id));
        router.get('/grosir', id ? { customer: id } : {}, {
            only: ['quotas', 'orders'], preserveState: true, preserveScroll: true, replace: true,
        });
    }

    function saveCustomer(e) {
        e.preventDefault();
        router.post('/pelanggan', newC, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: (page) => {
                const c = page.props.customers.find((x) => x.name === newC.name && (x.phone ?? '') === (newC.phone ?? ''));
                if (c) pick(c.id);
                setNewC(null);
            },
            onError: (er) => setErrors(er),
        });
    }

    function handleScan(e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const code = search.trim().toLowerCase();
        if (!code) return;
        const hit = products.find((p) => (p.barcode ?? '').toLowerCase() === code || (p.sku ?? '').toLowerCase() === code);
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
        const snapshot = { total, paid: paidNum, change, count: cart.length, channel: 'grosir', method, needsCash };
        router.post(
            '/grosir',
            {
                items: cart.map((i) => ({ product_id: i.id, qty: i.qty })),
                customer_id: customerId,
                payment_method: method,
                paid: needsCash ? paidNum : null,
            },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: () => {
                    clear();
                    setPaid('');
                    setMethod('transfer');
                    setErrors({});
                    setDone(snapshot);
                    pick('');
                },
                onError: (e) => setErrors(e),
            },
        );
    }

    return (
        <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 md:px-8">
            <Head title="Penjualan Grosir" />

            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold tracking-tight">Penjualan grosir</h1>
                    <p className="text-sm text-stone-600">Harga grosir dan agen berlaku otomatis sesuai jumlah pembelian.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Link href="/setoran" className={linkBtn}>
                        <ClipboardList className="h-4 w-4" /> Setoran saya
                    </Link>
                    <Link href="/grosir/rekap" className={linkBtn}>
                        <ShoppingCart className="h-4 w-4" /> Rekap grosir
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3 lg:gap-6">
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

                <section className="order-1 flex max-h-[calc(100vh-3rem)] flex-col rounded-2xl border border-stone-200 bg-white p-4 md:p-5 lg:sticky lg:top-6 lg:order-2">
                    {/* Pelanggan wajib dipilih sebelum bisa membayar */}
                    <div className="shrink-0 space-y-3 border-b border-stone-200 pb-4">
                        <div className="flex items-center justify-between gap-2">
                            <label htmlFor="grosir-customer" className="text-sm font-bold">
                                Pelanggan atau agen <span className="font-medium text-stone-600">(wajib)</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => setNewC({ name: '', phone: '' })}
                                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-bold underline-offset-4 hover:underline"
                            >
                                <UserPlus className="h-4 w-4" /> Baru
                            </button>
                        </div>
                        <select
                            id="grosir-customer"
                            className={box}
                            value={customerId}
                            onChange={(e) => pick(e.target.value)}
                            aria-invalid={!!errors.customer_id}
                        >
                            <option value="">Pilih pelanggan atau agen</option>
                            {customers.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.name}{c.phone ? ` (${c.phone})` : ''}
                                </option>
                            ))}
                        </select>
                        {errors.customer_id && (
                            <p role="alert" className="text-sm font-medium text-rust">{errors.customer_id}</p>
                        )}

                        {newC && (
                            <form onSubmit={saveCustomer} className="space-y-3 rounded-xl border border-stone-300 bg-stone-100 p-3">
                                <div className="font-bold">Tambah pelanggan baru</div>
                                <div className="space-y-1">
                                    <label htmlFor="new-customer-name" className="block text-sm font-bold">Nama pelanggan atau agen</label>
                                    <input
                                        id="new-customer-name"
                                        className={box}
                                        autoFocus
                                        value={newC.name}
                                        onChange={(e) => setNewC({ ...newC, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label htmlFor="new-customer-phone" className="block text-sm font-bold">
                                        No. HP atau WhatsApp <span className="font-medium text-stone-600">(opsional)</span>
                                    </label>
                                    <input
                                        id="new-customer-phone"
                                        className={box}
                                        inputMode="tel"
                                        value={newC.phone}
                                        onChange={(e) => setNewC({ ...newC, phone: e.target.value })}
                                    />
                                </div>
                                {errors.name && <p role="alert" className="text-sm font-medium text-rust">{errors.name}</p>}
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setNewC(null)}
                                        className="min-h-11 flex-1 rounded-xl border-2 border-stone-300 bg-white font-bold transition-colors hover:border-ink"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        className="min-h-11 flex-1 rounded-xl bg-ink font-bold text-paper transition-colors hover:bg-black"
                                    >
                                        Simpan
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-4 pr-1">
                        <CartList
                            cart={cart}
                            setQty={setQty}
                            onClear={clear}
                            isDec={isDec}
                            stepOf={stepOf}
                            lineTotal={lineTotal}
                            unitPrice={unitPrice}
                            quotas={quotas}
                            orders={orders}
                            grosir
                        />
                    </div>

                    <div className="shrink-0 border-t border-stone-200 pt-3">
                        <PaymentPanel
                            grosir
                            total={total}
                            count={cart.length}
                            channel="grosir"
                            setChannel={() => {}}
                            method={method}
                            setMethod={setMethod}
                            effectiveMethod={method}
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

Grosir.layout = (page) => <KasirLayout>{page}</KasirLayout>;