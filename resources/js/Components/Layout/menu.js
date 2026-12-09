import { usePage } from '@inertiajs/react';
import {
    BookOpen,
    Boxes,
    ClipboardCheck,
    ClipboardList,
    History,
    LayoutDashboard,
    Package,
    Settings,
    ShoppingBag,
    ShoppingBasket,
    ShoppingCart,
    Store,
    TrendingUp,
    Users,
    Truck,
} from 'lucide-react';

// Menu dikelompokkan secara modular. 
// Tanpa properti "roles" = tampil untuk semua pengguna yang sudah login.
// quick: true = ikut tampil di bar navigasi bawah (Mobile).
export const menu = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, quick: true },
    {
        group: 'Penjualan',
        icon: ShoppingBag,
        items: [
            { label: 'Kasir', href: '/kasir', icon: ShoppingCart, quick: true },
            { label: 'Riwayat', href: '/riwayat', icon: History, quick: true },
            { label: 'Setoran Shift', href: '/setoran', icon: ClipboardList, roles: ['kasir'] },
        ],
    },
    {
        group: 'Persediaan',
        icon: Boxes,
        roles: ['owner', 'admin'],
        items: [
            { label: 'Produk', href: '/produk', icon: Package, quick: true },
            { label: 'Stok Opname', href: '/opname', icon: ClipboardCheck },
            { label: 'Buku Stok', href: '/buku-stok', icon: BookOpen },
            { label: 'Daftar Belanja', href: '/belanja', icon: ShoppingBasket },
            { label: 'Grosir', href: '/grosir', icon: Truck },
        ],
    },
    { label: 'Laporan', href: '/laporan', icon: TrendingUp, roles: ['owner', 'admin'] },
    {
        group: 'Pengaturan',
        icon: Settings,
        roles: ['owner'],
        items: [
            { label: 'Pengguna', href: '/pengguna', icon: Users },
            { label: 'Toko', href: '/pengaturan', icon: Store },
            { label: 'Supplier', href: '/supplier', icon: Truck },
            { label: 'Log Aktivitas', href: '/log', icon: History },
        ],
    },
];

export const ROLE_LABEL = { 
    owner: 'Pemilik Toko', 
    admin: 'Admin Sistem', 
    kasir: 'Kasir Toko' 
};

// Menyaring menu sesuai peran (role) pengguna yang sedang login
export function menuFor(role) {
    const visible = (roles) => !roles || roles.includes(role);

    return menu
        .filter((s) => visible(s.roles))
        .map((s) => (s.items ? { ...s, items: s.items.filter((i) => visible(i.roles)) } : s))
        .filter((s) => !s.items || s.items.length > 0);
}

// Menampilkan item pilihan cepat di bar navigasi bawah khusus perangkat mobile
export const quickItems = (sections) => sections.flatMap((s) => s.items ?? [s]).filter((i) => i.quick);

// Hook untuk mengecek apakah URL / rute saat ini sedang aktif
export function useIsActive() {
    const { url } = usePage();
    const path = url.split('?')[0];

    return (href) => path === href || path.startsWith(href + '/');
}