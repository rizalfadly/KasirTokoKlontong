import { Head, router, useForm, usePage } from '@inertiajs/react';
import StockModal from '../../Components/StockModal';
import { useState } from 'react';
import KasirLayout from '../../Layouts/KasirLayout';
import ProductImageField from '../../Components/ProductImageField';
import { Plus, Search, Package, PackagePlus, Pencil, Trash2, Sparkles, X, CheckCircle2 } from 'lucide-react';
import MarginHint from '../../Components/MarginHint';
import { useDialog } from '../../Components/Dialog';
import { useToast } from '../../Components/Toast';

const rp = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const inputClass =
    'w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-ink outline-none transition focus:border-ink focus:bg-white focus:ring-4 focus:ring-yolk/40 placeholder:text-stone-500 placeholder:font-normal';

function Field({ label, error, hint, ...props }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-stone-500">{label}</span>
            <input {...props} className={inputClass} />
            {hint && !error && <span className="mt-1 block text-xs text-stone-500 font-medium">{hint}</span>}
            {error && <span className="mt-1 block text-xs font-extrabold text-rust">{error}</span>}
        </label>
    );
}

function UnitSelect({ label = 'Satuan', value, onChange, error, units = [] }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-stone-500">{label}</span>
            <select value={value} onChange={onChange} className={inputClass + ' cursor-pointer'}>
                {units.map((u) => (
                    <option key={u} value={u}>
                        {u}
                    </option>
                ))}
            </select>
            {error && <span className="mt-1 block text-xs font-extrabold text-rust">{error}</span>}
        </label>
    );
}

function StockBadge({ stock, min = 10 }) {
    if (stock === 0) return <span className="rounded-full bg-rust/10 px-3 py-1 text-xs font-extrabold text-rust border border-rust/40">Habis</span>;
    if (stock <= min)
        return <span className="rounded-full bg-yolk/25 px-3 py-1 text-xs font-extrabold text-ink border border-yolk/50">Menipis</span>;
    return <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-extrabold text-ink border border-stone-300">Aman</span>;
}

export default function ProdukIndex({
    products,
    units = ['kilo', 'liter', 'pcs', 'buah', 'unit', 'plastik', 'dus'],
    decimalUnits = ['kilo', 'liter'],
    suppliers = [],
    supplierPrices = [],
}) {
    const [search, setSearch] = useState('');
    const [editing, setEditing] = useState(null);

    const { auth } = usePage().props;
    const isOwner = auth?.user?.role === 'owner';
    const [stockFor, setStockFor] = useState(null);
    const dialog = useDialog();
    const toast = useToast();

    const addForm = useForm({
        name: '', sku: '', barcode: '', price: '', stock: '', cost_price: '',
        unit: 'pcs', icon: '', image: '', remove_image: false,
        wholesale_price: '', wholesale_min_qty: 10, limit_qty: '', limit_period: 'harian', limit_orders: '', min_stock: 10,
    });

    const editForm = useForm({
        name: '', sku: '', barcode: '', price: '', stock: '', cost_price: '',
        unit: 'pcs', icon: '', image: '', remove_image: false,
        wholesale_price: '', wholesale_min_qty: 10, limit_qty: '', limit_period: 'harian', limit_orders: '', min_stock: 10,
    });
    
    const q = search.trim().toLowerCase();
    const filtered = products.filter(
        (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.sku ?? '').toLowerCase().includes(q) ||
            (p.barcode ?? '').toLowerCase().includes(q),
    );

    function submitAdd(e) {
        e.preventDefault();
        addForm.post('/produk', {
            preserveScroll: true,
            onSuccess: () => addForm.reset(),
            onError: () => toast.error('Periksa kembali isian yang merah.'),
        });
    }

    function openEdit(p) {
        editForm.clearErrors();
        editForm.setData({
            name: p.name,
            price: p.price,
            stock: p.stock,
            unit: p.unit ?? 'pcs',
            icon: p.icon ?? '',
            image: '',
            sku: p.sku ?? '',
            barcode: p.barcode ?? '',
            remove_image: false,
            cost_price: p.cost_price ?? '',
            wholesale_price: p.wholesale_price ?? '',
            wholesale_min_qty: p.wholesale_min_qty ?? 10,
            limit_qty: p.limit_qty ?? '',
            limit_orders: p.limit_orders ?? '',
            limit_period: p.limit_period ?? 'harian',
            min_stock: p.min_stock ?? 10,
        });
        setEditing(p);
    }

    function submitEdit(e) {
        e.preventDefault();
        editForm.put(`/produk/${editing.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(null),
            onError: () => toast.error('Periksa kembali isian yang merah.'),
        });
    }

    async function remove(p) {
        const ok = await dialog.confirm(`Hapus produk "${p.name}" dari sistem?`, {
            title: 'Hapus produk', tone: 'danger', okText: 'Ya, hapus',
        });
        if (ok) router.delete(`/produk/${p.id}`, { preserveScroll: true });
    }

    return (
        <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
            <Head title="Manajemen Produk" />

            {/* Banner Full Color Supreme */}
            <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white  md:p-8">
                <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-15 pointer-events-none">
                    <Package className="h-64 w-64 " strokeWidth={1} />
                </div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold border border-white/20 text-paper">
                            <Sparkles className="h-3.5 w-3.5 text-yolk" />
                            <span>Katalog & Inventaris Toko</span>
                        </div>
                        <h1 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl flex items-center gap-2">
                            Manajemen Produk & Harga 
                        </h1>
                        <p className="mt-1 text-xs md:text-sm text-paper font-medium">
                            Kelola daftar produk, SKU, harga jual, harga grosir, dan satuan barang.
                        </p>
                    </div>
                </div>
            </div>

            {/* Form Tambah Produk */}
            <form onSubmit={submitAdd} className="rounded-2xl border border-stone-200 bg-white p-6 md:p-8  ">
                <h2 className="mb-6 flex items-center gap-2.5 text-base font-extrabold text-ink">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-stone-100 text-ink shadow-sm">
                        <Plus className="h-5 w-5" />
                    </div>
                    <span>Tambah Produk Baru</span>
                </h2>
                <div className="mb-6">
                    <ProductImageField form={addForm} />
                </div>
                <div className="grid gap-5 md:grid-cols-5">
                    <div className="space-y-5 md:col-span-2">
                        <Field
                            label="Nama Produk"
                            placeholder="mis. Telur Ayam Negeri"
                            value={addForm.data.name}
                            onChange={(e) => addForm.setData('name', e.target.value)}
                            error={addForm.errors.name}
                        />
                        <Field
                            label="SKU (Kode Produk) *"
                            placeholder="mis. TLR-AYM-001"
                            hint="Singkat, tanpa spasi. Pola: JENIS-NAMA-UKURAN"
                            autoCapitalize="characters"
                            value={addForm.data.sku}
                            onChange={(e) => addForm.setData('sku', e.target.value)}
                            error={addForm.errors.sku}
                        />
                        <Field
                            label="Barcode (Opsional)"
                            placeholder="Klik di sini lalu scan barcode kemasan"
                            value={addForm.data.barcode}
                            onChange={(e) => addForm.setData('barcode', e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                            error={addForm.errors.barcode}
                        />
                    </div>

                    <div className="space-y-5 md:col-span-3">
                        {isOwner && (
                            <div className="grid gap-5 md:grid-cols-2 rounded-2xl bg-stone-100 p-4 border border-stone-300">
                                <Field
                                    label="Harga Beli / Modal (Opsional)"
                                    type="number"
                                    min="0"
                                    placeholder="mis. 25000"
                                    value={addForm.data.cost_price}
                                    onChange={(e) => addForm.setData('cost_price', e.target.value)}
                                    error={addForm.errors.cost_price}
                                    hint="Hanya terlihat oleh owner. Terisi otomatis dari Stok Masuk."
                                />
                                <div className="flex items-center pt-2">
                                    <MarginHint price={addForm.data.price} cost={addForm.data.cost_price} />
                                </div>
                            </div>
                        )}

                        <div className="grid gap-5 md:grid-cols-3">
                            <Field
                                label="Harga Jual (Rp)"
                                type="number"
                                placeholder="28000"
                                value={addForm.data.price}
                                onChange={(e) => addForm.setData('price', e.target.value)}
                                error={addForm.errors.price}
                            />
                            <Field
                                label="Stok Awal"
                                type="number"
                                step={decimalUnits.includes(addForm.data.unit) ? '0.001' : '1'}
                                min="0"
                                placeholder="50"
                                value={addForm.data.stock}
                                onChange={(e) => addForm.setData('stock', e.target.value)}
                                error={addForm.errors.stock}
                            />
                            <UnitSelect
                                units={units}
                                value={addForm.data.unit}
                                onChange={(e) => addForm.setData('unit', e.target.value)}
                                error={addForm.errors.unit}
                            />
                            <Field
                                label="Stok Minimum"
                                type="number"
                                min="0"
                                step={decimalUnits.includes(addForm.data.unit) ? '0.001' : '1'}
                                value={addForm.data.min_stock}
                                onChange={(e) => addForm.setData('min_stock', e.target.value)}
                                error={addForm.errors.min_stock}
                                hint="Peringatan stok menipis muncul di angka ini."
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-200 flex justify-end">
                    <button
                        type="submit"
                        disabled={addForm.processing}
                        className="flex items-center gap-2 rounded-2xl bg-ink px-8 py-3.5 text-sm font-extrabold text-white  transition-all disabled:opacity-50"
                    >
                        <CheckCircle2 className="h-5 w-5 text-yolk" />
                        <span>{addForm.processing ? 'Menyimpan Produk...' : 'Simpan Produk Baru'}</span>
                    </button>
                </div>
            </form>

            {/* Daftar Produk */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 md:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
                    <h2 className="text-lg font-extrabold text-ink">
                        Daftar Produk Terdaftar <span className="rounded-full bg-stone-100 px-3 py-0.5 text-xs font-bold text-ink ml-2">{products.length}</span>
                    </h2>
                    <div className="relative w-full sm:w-80">
                        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                        <input
                            className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-11 pr-4 text-sm font-bold text-ink shadow-sm outline-none transition focus:border-ink focus:ring-4 focus:ring-yolk/40 placeholder:text-stone-500 placeholder:font-normal"
                            placeholder="Cari produk, SKU, atau barcode..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-stone-500">
                        <Package className="mx-auto mb-3 h-12 w-12 text-stone-400" />
                        <span className="font-bold text-stone-700 text-base">
                            {products.length === 0 ? 'Belum ada produk terdaftar.' : 'Produk tidak ditemukan.'}
                        </span>
                        <p className="text-xs text-stone-500 mt-1">Gunakan form di atas untuk menambahkan produk pertama kamu.</p>
                    </div>
                ) : (
                    <>
                    {/* Tampilan HP: satu kartu per produk, tanpa geser ke samping */}
                    <ul className="space-y-3 md:hidden">
                        {filtered.map((p) => (
                            <li key={p.id} className="rounded-xl border border-stone-200 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="text-base font-extrabold leading-snug text-ink">{p.name}</div>
                                        <div className="font-mono text-xs text-stone-600">{p.sku}</div>
                                    </div>
                                    <StockBadge stock={p.stock} min={p.min_stock} />
                                </div>

                                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                    <div>
                                        <dt className="text-stone-600">Harga jual</dt>
                                        <dd className="font-extrabold text-ink">
                                            {rp(p.price)} <span className="text-xs font-medium text-stone-600">/ {p.unit}</span>
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-stone-600">Stok</dt>
                                        <dd className="font-extrabold text-ink">
                                            {p.stock} <span className="text-xs font-medium text-stone-600">{p.unit}</span>
                                        </dd>
                                    </div>
                                    {isOwner && (
                                        <div className="col-span-2">
                                            <dt className="text-stone-600">Margin keuntungan</dt>
                                            <dd>
                                                {p.cost_price == null ? (
                                                    <span className="italic text-stone-600">Belum diisi</span>
                                                ) : (
                                                    <span className={'font-extrabold ' + (p.price - p.cost_price < 0 ? 'text-rust' : 'text-ink')}>
                                                        {rp(p.price - p.cost_price)}{' '}
                                                        <span className="font-medium text-stone-600">
                                                            ({p.price > 0 ? Math.round(((p.price - p.cost_price) / p.price) * 1000) / 10 : 0}%)
                                                        </span>
                                                    </span>
                                                )}
                                                <span className="ml-2 text-xs text-stone-600">
                                                    modal: {p.cost_price == null ? '-' : rp(p.cost_price)}
                                                </span>
                                            </dd>
                                        </div>
                                    )}
                                </dl>

                                <div className="mt-3 flex gap-2 border-t border-stone-200 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => setStockFor(p)}
                                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-stone-300 bg-white text-sm font-bold text-ink transition-colors hover:border-ink"
                                    >
                                        <PackagePlus className="h-4 w-4" /> Stok
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => openEdit(p)}
                                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-stone-300 bg-white text-sm font-bold text-ink transition-colors hover:border-ink"
                                    >
                                        <Pencil className="h-4 w-4" /> Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => remove(p)}
                                        aria-label={`Hapus ${p.name}`}
                                        className="inline-flex min-h-11 w-12 items-center justify-center rounded-xl bg-rust/10 text-rust transition-colors hover:bg-rust/20"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>

                    {/* Tampilan tablet dan desktop */}
                    <div className="hidden overflow-x-auto md:block">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-b border-stone-200 text-xs font-bold text-stone-500">
                                    <th className="pb-3 px-3">Produk & SKU</th>
                                    <th className="pb-3 px-3">Harga Jual</th>
                                    {isOwner && <th className="pb-3 px-3">Margin Keuntungan</th>}
                                    <th className="pb-3 px-3">Stok Saat Ini</th>
                                    <th className="pb-3 px-3">Status</th>
                                    <th className="pb-3 px-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-200 text-sm">
                                {filtered.map((p) => (
                                    <tr key={p.id} className="transition-colors hover:bg-stone-100 group">
                                        <td className="py-4 px-3">
                                            <div className="font-extrabold text-ink">{p.name}</div>
                                            <div className="font-mono text-xs font-semibold text-ink">{p.sku}</div>
                                        </td>
                                        <td className="py-4 px-3 font-extrabold text-ink">
                                            {rp(p.price)}
                                            <span className="text-xs font-bold text-stone-500 ml-1">/ {p.unit}</span>
                                        </td>
                                        {isOwner && (
                                            <td className="py-4 px-3 text-xs">
                                                {p.cost_price == null ? (
                                                    <span className="text-stone-500 italic">Belum diisi</span>
                                                ) : (
                                                    <span className={'font-extrabold ' + (p.price - p.cost_price < 0 ? 'text-rust' : 'text-ink')}>
                                                        {rp(p.price - p.cost_price)}{' '}
                                                        <span className="font-bold text-stone-500">
                                                            ({p.price > 0 ? Math.round(((p.price - p.cost_price) / p.price) * 1000) / 10 : 0}%)
                                                        </span>
                                                    </span>
                                                )}
                                                <div className="text-xs font-semibold text-stone-500 mt-0.5">modal: {p.cost_price == null ? '-' : rp(p.cost_price)}</div>
                                            </td>
                                        )}
                                        <td className="py-4 px-3 font-extrabold text-stone-700">
                                            {p.stock} <span className="text-xs font-bold text-stone-500 ">{p.unit}</span>
                                        </td>
                                        <td className="py-4 px-3">
                                            <StockBadge stock={p.stock} min={p.min_stock} />
                                        </td>
                                        <td className="py-4 px-3 text-right">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setStockFor(p)}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-stone-100 px-3 py-2 text-xs font-bold text-ink hover:bg-stone-100 transition-colors"
                                                    title="Tambah / Kurangi Stok"
                                                >
                                                    <PackagePlus className="h-4 w-4" /> Stok
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(p)}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-stone-100 px-3 py-2 text-xs font-bold text-ink hover:bg-stone-100 transition-colors"
                                                    title="Edit Produk"
                                                >
                                                    <Pencil className="h-4 w-4" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => remove(p)}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-rust/10 px-3 py-2 text-xs font-bold text-rust hover:bg-rust/10 transition-colors"
                                                    title="Hapus Produk"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    </>
                )}
            </div>

            {/* Pop-up Modal Edit Produk */}
            {editing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 animate-in fade-in duration-200">
                    <form
                        onSubmit={submitEdit}
                        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-white/80 bg-white animate-in zoom-in-95 duration-300 overflow-hidden"
                    >
                        {/* Header Modal */}
                        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-5 bg-stone-50/50">
                            <h2 className="flex items-center gap-2.5 text-base font-extrabold text-ink">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-ink shadow-sm">
                                    <Pencil className="h-4 w-4" />
                                </div>
                                <span>Edit Detail Produk: {editing.name}</span>
                            </h2>
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-500 hover:bg-stone-200 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Isi Konten Modal (Scrollable) */}
                        <div className="flex-1 space-y-5 overflow-y-auto p-6 md:p-8">
                            <ProductImageField form={editForm} existingUrl={editing.image_url} />
                            
                            <Field
                                label="Nama Produk"
                                value={editForm.data.name}
                                onChange={(e) => editForm.setData('name', e.target.value)}
                                error={editForm.errors.name}
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <Field
                                    label="SKU"
                                    autoCapitalize="characters"
                                    value={editForm.data.sku}
                                    onChange={(e) => editForm.setData('sku', e.target.value)}
                                    error={editForm.errors.sku}
                                />
                                <Field
                                    label="Barcode"
                                    value={editForm.data.barcode}
                                    onChange={(e) => editForm.setData('barcode', e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                                    error={editForm.errors.barcode}
                                />
                            </div>

                            {isOwner && (
                                <div className="grid grid-cols-2 gap-4 rounded-2xl bg-stone-100 p-4 border border-stone-300">
                                    <Field
                                        label="Harga Beli / Modal (Opsional)"
                                        type="number"
                                        min="0"
                                        placeholder="mis. 25000"
                                        value={editForm.data.cost_price}
                                        onChange={(e) => editForm.setData('cost_price', e.target.value)}
                                        error={editForm.errors.cost_price}
                                        hint="Hanya terlihat oleh owner. Terisi otomatis dari Stok Masuk."
                                    />
                                    <div className="flex items-center pt-2">
                                        <MarginHint price={editForm.data.price} cost={editForm.data.cost_price} />
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-3 gap-4">
                                <Field
                                    label="Harga Jual (Rp)"
                                    type="number"
                                    value={editForm.data.price}
                                    onChange={(e) => editForm.setData('price', e.target.value)}
                                    error={editForm.errors.price}
                                />
                                <Field
                                    label="Stok"
                                    disabled
                                    hint="Ubah stok via tombol Stok di tabel."
                                    type="number"
                                    step={decimalUnits.includes(editForm.data.unit) ? '0.001' : '1'}
                                    min="0"
                                    value={editForm.data.stock}
                                    onChange={(e) => editForm.setData('stock', e.target.value)}
                                    error={editForm.errors.stock}
                                />
                                <UnitSelect
                                    units={units}
                                    value={editForm.data.unit}
                                    onChange={(e) => editForm.setData('unit', e.target.value)}
                                    error={editForm.errors.unit}
                                />
                                <Field
                                    label="Stok Minimum"
                                    type="number"
                                    min="0"
                                    step={decimalUnits.includes(editForm.data.unit) ? '0.001' : '1'}
                                    value={editForm.data.min_stock}
                                    onChange={(e) => editForm.setData('min_stock', e.target.value)}
                                    error={editForm.errors.min_stock}
                                    hint="Peringatan stok menipis muncul di angka ini."
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-stone-200">
                                <Field label="Harga Grosir (Rp)" type="number" min="0" placeholder="opsional"
                                    value={editForm.data.wholesale_price}
                                    onChange={(e) => editForm.setData('wholesale_price', e.target.value)}
                                    error={editForm.errors.wholesale_price} />
                                <Field label="Grosir Mulai Dari Qty" type="number" min="0" step="0.001"
                                    value={editForm.data.wholesale_min_qty}
                                    onChange={(e) => editForm.setData('wholesale_min_qty', e.target.value)}
                                    error={editForm.errors.wholesale_min_qty} />
                                <Field label="Jatah per Pelanggan" type="number" min="0" step="0.001" placeholder="kosong = tanpa jatah"
                                    value={editForm.data.limit_qty}
                                    onChange={(e) => editForm.setData('limit_qty', e.target.value)}
                                    error={editForm.errors.limit_qty} />
                                <Field label="Maks. Kali Beli per Periode" type="number" min="1" placeholder="kosong = tanpa batas"
                                    value={editForm.data.limit_orders}
                                    onChange={(e) => editForm.setData('limit_orders', e.target.value)}
                                    error={editForm.errors.limit_orders} />
                                <UnitSelect label="Periode Jatah" units={['harian', 'mingguan']}
                                    value={editForm.data.limit_period}
                                    onChange={(e) => editForm.setData('limit_period', e.target.value)}
                                    error={editForm.errors.limit_period} />
                            </div>
                        </div>

                        {/* Footer Modal Aksi */}
                        <div className="flex gap-3 border-t border-stone-200 px-6 py-4 bg-stone-50/50">
                            <button
                                type="button"
                                onClick={() => setEditing(null)}
                                className="flex-1 rounded-2xl border border-stone-200 bg-white py-3.5 text-sm font-bold text-stone-700 hover:bg-stone-100 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="flex-1 rounded-2xl bg-ink py-3.5 text-sm font-extrabold text-white  transition-all disabled:opacity-50"
                            >
                                {editForm.processing ? 'Menyimpan Perubahan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Stok Masuk */}
            {stockFor && (
                <StockModal
                    key={stockFor.id}
                    product={stockFor}
                    decimalUnits={decimalUnits}
                    isOwner={isOwner}
                    suppliers={suppliers}
                    supplierPrices={supplierPrices}
                    onClose={() => setStockFor(null)}
                />
            )}
        </div>
    );
}

ProdukIndex.layout = (page) => <KasirLayout>{page}</KasirLayout>;