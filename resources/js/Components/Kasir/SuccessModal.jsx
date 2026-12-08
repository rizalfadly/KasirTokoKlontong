import { useEffect, useRef } from 'react';
import { CheckCircle2, Printer, PlusCircle } from 'lucide-react';
import { rp, num } from '../../lib/format';

// ====== Format struk: disamakan dengan resources/js/Pages/riwayat/nota.jsx ======
const PAPERS = {
    58: { width: '58mm', page: '58mm auto' },
    80: { width: '80mm', page: '80mm auto' },
    a4: { width: '100%', page: 'A4' },
};
const CHANNEL_LABEL = { offline: 'Offline', tokopedia: 'Tokopedia', shopee: 'Shopee', grosir: 'Grosir' };
const PAY_LABEL = { tunai: 'Tunai', qris: 'QRIS', transfer: 'Transfer', marketplace: 'Via Marketplace' };

const rpNota = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

const fmtDate = (d) =>
    new Date(d).toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const esc = (v) =>
    String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

// Ukuran kertas mengikuti pilihan di halaman nota riwayat (disimpan di localStorage yang sama)
function getPaper() {
    try {
        const saved = localStorage.getItem('nota_paper');
        return PAPERS[saved] ? saved : '58';
    } catch {
        return '58';
    }
}

// Ambil data transaksi terakhir kasir (JSON kecil, tanpa memuat halaman React)
async function fetchLastSale() {
    const res = await fetch('/riwayat/terakhir', {
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'same-origin',
    });
    if (!res.ok) throw new Error('Gagal mengambil data nota');
    return res.json();
}

function buildReceiptHtml({ sale, store }) {
    const paperKey = getPaper();
    const p = PAPERS[paperKey];
    const row = (l, r, bold = false) =>
        `<div class="row${bold ? ' bold' : ''}"><span class="l">${esc(l)}</span><span class="r">${esc(r)}</span></div>`;

    const items = (sale.items ?? [])
        .map(
            (it) => `
            <div class="item">
                <div class="name">${esc(it.product?.name ?? 'Produk Dihapus')}</div>
                <div class="row">
                    <span>${esc(num(it.qty))} ${esc(it.product?.unit ?? '')} × ${esc(rpNota(it.price))}</span>
                    <span class="bold">${esc(rpNota(it.subtotal))}</span>
                </div>
            </div>`,
        )
        .join('');

    const pay =
        sale.payment_method === 'tunai'
            ? row('Tunai', rpNota(sale.paid)) + row('Kembali', rpNota(sale.change_amount))
            : row('Status', 'LUNAS');

    const footer = store?.footer || 'Terima kasih atas kunjungan Anda!\nBarang yang sudah dibeli tidak dapat ditukar.';

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<title>Nota ${esc(sale.invoice)}</title>
<style>
    @page { size: ${p.page}; margin: 2mm; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #fff; }
    body {
        width: 100%;
        font-family: ui-monospace, 'Courier New', monospace;
        font-size: 10px;
        line-height: 1.25;
        color: #000;
    }
    .center { text-align: center; }
    .bold { font-weight: 800; }
    .store-name { font-weight: 900; text-transform: uppercase; letter-spacing: .05em; font-size: 12px; }
    .sans { font-family: Arial, Helvetica, sans-serif; font-size: 10px; }
    .slogan { font-style: italic; font-weight: 700; }
    .pre { white-space: pre-line; }
    .line { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 4px; }
    .row .l { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 4px; }
    .row .r { flex-shrink: 0; text-align: right; }
    .item { margin-bottom: 6px; }
    .name { font-weight: 700; word-break: break-word; }
    .total { font-weight: 900; font-size: 12px; }
</style>
</head>
<body>
    <div class="center">
        <div class="store-name">${esc(store?.name || 'Kasir Toko')}</div>
        ${store?.address ? `<div class="sans pre">${esc(store.address)}</div>` : ''}
        ${store?.phone ? `<div class="sans">Telp/WA: ${esc(store.phone)}</div>` : ''}
        ${store?.slogan ? `<div class="sans slogan">${esc(store.slogan)}</div>` : ''}
    </div>
    <hr class="line" />
    ${row('No', sale.invoice)}
    ${row('Tgl', fmtDate(sale.created_at))}
    ${row('Kasir', sale.user?.username ?? '-')}
    ${row('Channel', CHANNEL_LABEL[sale.channel] ?? sale.channel ?? '-')}
    ${row('Bayar', PAY_LABEL[sale.payment_method] ?? sale.payment_method ?? '-')}
    <hr class="line" />
    ${items}
    <hr class="line" />
    <div class="row total"><span>TOTAL</span><span>${esc(rpNota(sale.total))}</span></div>
    ${pay}
    <hr class="line" />
    <div class="center sans pre">${esc(footer)}</div>
</body>
</html>`;
}

// Cetak hanya struk lewat iframe tersembunyi (tanpa memuat aplikasi lagi, jadi cepat)
function printReceipt(data) {
    const old = document.getElementById('print-frame-nota');
    if (old) old.remove();

    const iframe = document.createElement('iframe');
    iframe.id = 'print-frame-nota';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '1px';
    iframe.style.height = '1px';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';

    const cleanup = () => iframe.remove();

    iframe.onload = () => {
        const win = iframe.contentWindow;
        if (!win) return cleanup();
        win.onafterprint = cleanup;
        win.focus();
        win.print();
        setTimeout(cleanup, 120000); // jaga-jaga kalau afterprint tidak terpanggil
    };

    iframe.srcdoc = buildReceiptHtml(data);
    document.body.appendChild(iframe);
}

export default function SuccessModal({ done, onClose }) {
    const cache = useRef(null);

    // Ambil data nota di belakang layar begitu modal muncul, supaya klik cetak langsung jalan
    useEffect(() => {
        cache.current = null;
        if (!done) return;

        let alive = true;
        fetchLastSale()
            .then((d) => {
                if (alive) cache.current = d;
            })
            .catch(() => {});

        return () => {
            alive = false;
        };
    }, [done]);

    useEffect(() => {
        if (!done) return;
        const onKey = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [done, onClose]);

    async function handlePrint() {
        try {
            const data = cache.current ?? (await fetchLastSale());
            printReceipt(data);
            onClose(); // tutup notif sukses, iframe cetak tetap jalan karena ada di document.body
        } catch {
            alert('Nota gagal dimuat. Coba lagi atau cetak dari halaman Riwayat.');
        }
    }

    if (!done) return null;

    const { total, paid, change, count, channel, method, needsCash } = done;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/70 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="success-title"
                className="w-full max-w-md overflow-hidden rounded-2xl bg-white"
            >
                <div className="flex flex-col items-center bg-paper px-6 pb-5 pt-7 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-ink text-yolk">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h2 id="success-title" className="text-2xl font-extrabold tracking-tight">Transaksi selesai</h2>
                    <p className="mt-1 text-sm text-stone-600">
                        Pembayaran berhasil, {channel === 'grosir' ? 'penjualan grosir' : 'penjualan di toko'}.
                    </p>
                </div>

                <div className="space-y-5 p-6">
                    <dl className="divide-y divide-stone-200 text-base">
                        <div className="flex items-center justify-between py-2.5">
                            <dt className="text-stone-600">Total belanja</dt>
                            <dd className="text-lg font-extrabold tabular-nums">{rp(total)}</dd>
                        </div>
                        <div className="flex items-center justify-between py-2.5">
                            <dt className="text-stone-600">Jumlah item</dt>
                            <dd className="font-bold">{num(count)} jenis produk</dd>
                        </div>
                        <div className="flex items-center justify-between py-2.5">
                            <dt className="text-stone-600">Metode bayar</dt>
                            <dd className="font-bold">{PAY_LABEL[method] ?? method}</dd>
                        </div>
                        {needsCash && (
                            <div className="flex items-center justify-between py-2.5">
                                <dt className="text-stone-600">Uang diterima</dt>
                                <dd className="font-bold tabular-nums">{rp(paid)}</dd>
                            </div>
                        )}
                    </dl>

                    {needsCash && (
                        <div className="flex items-center justify-between rounded-xl bg-yolk px-4 py-3 text-ink">
                            <span className="text-base font-bold">Uang kembali</span>
                            <span className="text-2xl font-extrabold tabular-nums">{rp(change)}</span>
                        </div>
                    )}

                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-ink text-base font-bold text-paper transition-colors hover:bg-black"
                        >
                            <Printer className="h-5 w-5" /> Cetak nota
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            autoFocus
                            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl border-2 border-stone-300 bg-white text-base font-bold transition-colors hover:border-ink"
                        >
                            <PlusCircle className="h-5 w-5" /> Transaksi baru
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
