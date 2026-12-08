import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import KasirLayout from '../Layouts/KasirLayout';

function StopPerson() {
    return (
        <svg viewBox="0 0 320 270" className="mx-auto h-60 w-auto" role="img" aria-label="Orang berkata stop">
            <style>{`
                @keyframes wave {
                    0%, 100% { transform: rotate(-7deg); }
                    50% { transform: rotate(7deg); }
                }
                .wave { transform-origin: 124px 136px; animation: wave 1.2s ease-in-out infinite; }
                @media (prefers-reduced-motion: reduce) { .wave { animation: none; } }
            `}</style>

            {/* Bayangan di lantai */}
            <ellipse cx="160" cy="258" rx="72" ry="8" fill="#1B2420" opacity="0.1" />

            {/* Kaki */}
            <rect x="136" y="196" width="22" height="54" rx="8" fill="#3A4540" />
            <rect x="164" y="196" width="22" height="54" rx="8" fill="#3A4540" />
            <ellipse cx="144" cy="252" rx="16" ry="7" fill="#1B2420" />
            <ellipse cx="178" cy="252" rx="16" ry="7" fill="#1B2420" />

            {/* Lengan kanan (turun) */}
            <line x1="198" y1="136" x2="212" y2="192" stroke="#1B2420" strokeWidth="18" strokeLinecap="round" />
            <circle cx="213" cy="198" r="10" fill="#fcd9b6" stroke="#e8b88a" />

            {/* Badan */}
            <rect x="118" y="116" width="84" height="88" rx="26" fill="#1B2420" />
            {/* Apron */}
            <rect x="133" y="144" width="54" height="60" rx="10" fill="#F6F6F2" />
            <ellipse cx="160" cy="172" rx="9" ry="11" fill="#F5B82E" />
            <ellipse cx="157" cy="168" rx="2.5" ry="3.5" fill="#fff" opacity="0.7" />

            {/* Kepala */}
            <circle cx="160" cy="84" r="30" fill="#fcd9b6" stroke="#e8b88a" />
            {/* Topi */}
            <path d="M130 82 A30 30 0 0 1 190 82 Z" fill="#F5B82E" />
            <rect x="172" y="74" width="30" height="8" rx="4" fill="#E8A91A" />
            {/* Alis tegas */}
            <line x1="141" y1="89" x2="154" y2="93" stroke="#1B2420" strokeWidth="3" strokeLinecap="round" />
            <line x1="179" y1="89" x2="166" y2="93" stroke="#1B2420" strokeWidth="3" strokeLinecap="round" />
            {/* Mata */}
            <circle cx="149" cy="99" r="3.2" fill="#1B2420" />
            <circle cx="171" cy="99" r="3.2" fill="#1B2420" />
            {/* Mulut (berseru) */}
            <ellipse cx="160" cy="111" rx="7" ry="5.5" fill="#1B2420" />

            {/* Lengan kiri (terangkat) + telapak tangan */}
            <g className="wave">
                <line x1="124" y1="136" x2="96" y2="104" stroke="#1B2420" strokeWidth="18" strokeLinecap="round" />
                <g stroke="#e8b88a" strokeWidth="1" fill="#fcd9b6">
                    <rect x="76" y="58" width="8" height="32" rx="4" />
                    <rect x="84.5" y="52" width="8" height="38" rx="4" />
                    <rect x="93" y="52" width="8" height="38" rx="4" />
                    <rect x="101.5" y="58" width="8" height="32" rx="4" />
                    <ellipse cx="93" cy="92" rx="18" ry="16" />
                    <ellipse cx="72" cy="94" rx="5.5" ry="11" transform="rotate(-28 72 94)" />
                </g>
            </g>

            {/* Balon ucapan */}
            <polygon points="214,68 206,90 236,68" fill="#fff" stroke="#1B2420" strokeWidth="3" strokeLinejoin="round" />
            <rect x="198" y="12" width="116" height="58" rx="16" fill="#fff" stroke="#1B2420" strokeWidth="3" />
            <polygon points="216,66 208,86 234,66" fill="#fff" />
            <text
                x="256"
                y="50"
                textAnchor="middle"
                fontSize="28"
                fontWeight="800"
                fill="#B8321F"
                fontFamily="system-ui, sans-serif"
            >
                STOP!
            </text>
        </svg>
    );
}

export default function Forbidden() {
    const { auth } = usePage().props;
    const user = auth?.user;

    return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4">
            <Head title="403 - Akses ditolak" />

            <div className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center">
                <StopPerson />

                <div className="mt-2 text-7xl font-extrabold leading-none tracking-tight">403</div>
                <h1 className="mt-3 text-2xl font-bold">Akses ditolak</h1>
                <p className="mt-2 text-base text-stone-700">
                    Maaf, kamu tidak punya izin untuk membuka halaman ini.
                    {user ? ' Hubungi owner kalau kamu memerlukan akses.' : ' Silakan masuk terlebih dahulu.'}
                </p>

                {user && (
                    <p className="mt-3 inline-block rounded-full bg-yolk/25 px-4 py-1.5 text-sm font-bold">
                        Peranmu saat ini: <span className="capitalize">{user.role}</span>
                    </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-stone-300 bg-white px-5 font-bold transition-colors hover:border-ink"
                    >
                        <ArrowLeft className="h-4 w-4" /> Kembali
                    </button>
                    <Link
                        href={user ? '/dashboard' : '/login'}
                        className="inline-flex min-h-12 items-center rounded-xl bg-yolk px-5 font-bold text-ink transition-colors hover:bg-yolk-dark"
                    >
                        {user ? 'Ke dashboard' : 'Masuk'}
                    </Link>
                </div>
            </div>
        </div>
    );
}

Forbidden.layout = (page) => <KasirLayout>{page}</KasirLayout>;