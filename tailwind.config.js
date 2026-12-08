import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                ink: '#1B2420',   // hijau-hitam tinta: teks, panel gelap
                yolk: { DEFAULT: '#F5B82E', dark: '#E8A91A' }, // kuning telur: aksi utama
                paper: '#F6F6F2', // putih tulang: latar halaman
                rust: '#B8321F',  // khusus error / bahaya
            },
            fontFamily: {
                sans: ['"Bricolage Grotesque"', 'Figtree', ...defaultTheme.fontFamily.sans],
            },
        },
    },

    plugins: [forms],
};
