import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Eye, EyeOff, ArrowLeft, TriangleAlert, LoaderCircle } from 'lucide-react';

/*
 * Palet
 *  ink   #1B2420  hijau-hitam tinta (teks, bayangan malam)
 *  yolk  #F5B82E  kuning kuning-telur (tombol, matahari terbenam)
 *  paper #F6F6F2  putih tulang dingin (sisi form)
 *  rust  #B8321F  khusus pesan error
 */

const FONT = { fontFamily: "'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif" };

const SCENE_CSS = `
@keyframes sun-glow { 0%,100% { opacity: .75; transform: scale(1); } 50% { opacity: 1; transform: scale(1.08); } }
@keyframes hen-peck {
    0%, 55%, 100% { transform: rotate(0); }
    64% { transform: rotate(-13deg); }
    72% { transform: rotate(0); }
    80% { transform: rotate(-11deg); }
    88% { transform: rotate(0); }
}
.sun-glow { transform-box: fill-box; transform-origin: center; animation: sun-glow 7s ease-in-out infinite; }
.peck { transform-box: fill-box; transform-origin: 50% 100%; animation: hen-peck 4.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .sun-glow, .peck { animation: none; } }
`;

/* Ilustrasi peternakan saat matahari terbenam: keranjang telur, ayam yang mematuk, lumbung. */
function Scene() {
    const eggs = [
        [118, 636, '#D4A06A'], [150, 622, '#F4EFE5'], [186, 626, '#C98F58'], [220, 636, '#D4A06A'],
        [136, 650, '#F4EFE5'], [172, 646, '#D4A06A'], [206, 652, '#F4EFE5'],
    ];

    return (
        <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            className="h-full w-full"
        >
            <style>{SCENE_CSS}</style>
            <defs>
                <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#14303A" />
                    <stop offset=".38" stopColor="#3F5B63" />
                    <stop offset=".62" stopColor="#DE9A55" />
                    <stop offset=".72" stopColor="#F5B82E" />
                </linearGradient>
                <radialGradient id="glow">
                    <stop offset="0" stopColor="#FFE7A0" stopOpacity=".9" />
                    <stop offset="1" stopColor="#F5B82E" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#6E9446" />
                    <stop offset="1" stopColor="#27472B" />
                </linearGradient>
                <g id="hen">
                    <ellipse cx="0" cy="0" rx="36" ry="6" fill="#1E3A20" opacity=".35" />
                    <path d="M-8 -14V-1M8 -14V-1M-14 0h12M2 0h12" stroke="#D49A2A" strokeWidth="3" strokeLinecap="round" fill="none" />
                    <path d="M24 -48Q56 -84 46 -34Z" fill="#8E4A22" />
                    <ellipse cx="0" cy="-38" rx="34" ry="26" fill="#B8672E" />
                    <ellipse cx="6" cy="-37" rx="20" ry="13" fill="#8E4A22" />
                    <ellipse cx="-25" cy="-52" rx="11" ry="15" fill="#B8672E" />
                    <circle cx="-29" cy="-63" r="12" fill="#B8672E" />
                    <path d="M-40 -64l-12 5 12 4z" fill="#F5B82E" />
                    <circle cx="-30" cy="-77" r="5" fill="#C23B22" />
                    <circle cx="-23" cy="-75" r="4" fill="#C23B22" />
                    <ellipse cx="-38" cy="-53" rx="3" ry="5" fill="#C23B22" />
                    <circle cx="-34" cy="-65" r="1.8" fill="#1B2420" />
                </g>
            </defs>

            {/* langit, matahari, bukit jauh */}
            <rect width="600" height="800" fill="url(#sky)" />
            <circle className="sun-glow" cx="430" cy="478" r="150" fill="url(#glow)" />
            <circle cx="430" cy="478" r="32" fill="#FFEBB0" />
            <path d="M0 545Q120 505 250 538T520 522T600 540V800H0Z" fill="#4A6450" />

            {/* pohon & lumbung */}
            <rect x="500" y="505" width="8" height="45" fill="#2A3E2E" />
            <ellipse cx="505" cy="488" rx="50" ry="40" fill="#2F4A38" />
            <ellipse cx="468" cy="506" rx="30" ry="25" fill="#2F4A38" />
            <polygon points="108,478 126,432 190,404 256,432 276,478" fill="#7E3527" />
            <polygon points="98,480 124,426 190,396 258,426 288,480 276,472 256,438 190,412 128,438 112,472" fill="#2B2326" />
            <rect x="108" y="470" width="168" height="100" fill="#8E3B2C" />
            <rect x="168" y="510" width="52" height="60" fill="#2B1A18" />
            <path d="M168 510l52 60M220 510l-52 60" stroke="#8E3B2C" strokeWidth="4" />
            <rect x="180" y="450" width="28" height="22" fill="#2B1A18" />

            {/* padang rumput & pagar */}
            <path d="M0 578Q150 546 320 572T600 556V800H0Z" fill="url(#grass)" />
            <g fill="#6B4A2B">
                <rect x="0" y="556" width="340" height="5" />
                <rect x="0" y="574" width="340" height="5" />
                {[0, 56, 112, 168, 224, 280, 336].map((x) => (
                    <rect key={x} x={x} y="545" width="7" height="48" />
                ))}
            </g>

            {/* ayam: dari yang jauh ke yang dekat */}
            <g transform="translate(352 628) scale(.62)"><g className="peck" style={{ animationDelay: '-1.4s' }}><use href="#hen" /></g></g>
            <g transform="translate(520 646) scale(.78)"><g className="peck" style={{ animationDelay: '-2.8s' }}><use href="#hen" /></g></g>
            <g transform="translate(440 712)"><g className="peck"><use href="#hen" /></g></g>

            {/* keranjang telur */}
            <path d="M70 660C70 560 270 560 270 660" fill="none" stroke="#8A5A2B" strokeWidth="9" strokeLinecap="round" />
            <ellipse cx="170" cy="654" rx="106" ry="20" fill="#6E4521" />
            {eggs.map(([x, y, c]) => (
                <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="20" ry="25" fill={c} stroke="rgba(27,36,32,.25)" strokeWidth="1" />
            ))}
            <path d="M62 654Q170 692 278 654L252 752Q170 772 88 752Z" fill="#B07A40" />
            <path d="M68 676Q170 712 272 676M76 702Q170 736 264 702M84 728Q170 758 256 728" stroke="#8A5A2B" strokeWidth="3" fill="none" />
            <path d="M62 654Q170 692 278 654" stroke="#C99458" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M40 780l30-34M70 784l26-40M240 786l-18-40M276 782l-30-38M300 770l-34-26" stroke="#E4B94E" strokeWidth="3" strokeLinecap="round" />
        </svg>
    );
}

function Brand() {
    const { store } = usePage().props;
    const name = store?.name || 'Brian Berkah Telur';
    const logo = store?.logo_url || '/images/logotoko.png';

    return (
        <div className="flex items-center gap-3">
            <img src={logo} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1" />
            <span className="text-xl font-bold tracking-tight">{name}</span>
        </div>
    );
}

const fieldCls = (hasError) =>
    `h-14 w-full rounded-xl border-2 bg-white px-4 text-base text-[#1B2420] outline-none transition
     placeholder:text-stone-400 focus:ring-4 focus:ring-[#F5B82E]/40
     ${hasError ? 'border-[#B8321F]' : 'border-stone-300 focus:border-[#1B2420]'}`;

function FieldError({ id, children }) {
    if (!children) return null;
    return (
        <p id={id} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-[#B8321F]">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{children}</span>
        </p>
    );
}

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        username: '',
        password: '',
        remember: false,
    });
    const [show, setShow] = useState(false);
    const [capsOn, setCapsOn] = useState(false);

    const usernameError =
        errors.username === 'These credentials do not match our records.'
            ? 'Username atau kata sandi salah. Periksa lagi, lalu coba masuk kembali.'
            : errors.username;

    function submit(e) {
        e.preventDefault();
        post('/login', { onFinish: () => reset('password') });
    }

    return (
        <div className="min-h-screen bg-[#F6F6F2] text-[#1B2420] lg:grid lg:grid-cols-[5fr_6fr]" style={FONT}>
            <Head title="Masuk">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;700;800&display=swap"
                />
            </Head>

            {/* Panel ilustrasi: pita di atas pada HP, kolom penuh di desktop */}
            <aside className="relative bg-[#14303A] text-[#F6F6F2] lg:min-h-screen">
                <div className="relative z-10 px-6 py-5 lg:px-12 lg:pt-12">
                    <Brand />
                    <p className="mt-6 hidden max-w-xs text-lg leading-snug text-white/85 lg:block">
                        Kasir, stok telur dan sembako, serta setoran harian. Semua dicatat di satu tempat.
                    </p>
                </div>
                <div className="relative h-52 sm:h-64 lg:absolute lg:inset-0 lg:h-auto">
                    <Scene />
                </div>
            </aside>

            {/* Sisi form */}
            <main className="flex items-center justify-center px-6 py-10 lg:px-16">
                <div className="w-full max-w-sm">
                    <h1 className="text-4xl font-extrabold tracking-tight">Masuk</h1>
                    <p className="mt-2 text-base text-stone-600">Buka kasir dan lihat stok hari ini.</p>

                    {status && (
                        <div role="status" className="mt-6 rounded-xl bg-[#F5B82E]/25 px-4 py-3 text-sm font-medium">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
                        <div className="space-y-2">
                            <label htmlFor="username" className="block text-sm font-bold">Username</label>
                            <input
                                id="username"
                                type="text"
                                value={data.username}
                                onChange={(e) => setData('username', e.target.value)}
                                placeholder="Contoh: kasir1"
                                autoComplete="username"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                autoFocus
                                aria-invalid={!!usernameError}
                                aria-describedby={usernameError ? 'username-error' : undefined}
                                className={fieldCls(!!usernameError)}
                            />
                            <FieldError id="username-error">{usernameError}</FieldError>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-baseline justify-between">
                                <label htmlFor="password" className="block text-sm font-bold">Kata sandi</label>
                                {canResetPassword && (
                                    <Link
                                        href="/forgot-password"
                                        className="rounded text-sm font-medium underline underline-offset-4 outline-none hover:text-stone-600 focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60"
                                    >
                                        Lupa kata sandi?
                                    </Link>
                                )}
                            </div>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={show ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    onKeyUp={(e) => setCapsOn(e.getModifierState?.('CapsLock') ?? false)}
                                    onBlur={() => setCapsOn(false)}
                                    placeholder="Kata sandi kamu"
                                    autoComplete="current-password"
                                    aria-invalid={!!errors.password}
                                    aria-describedby={errors.password ? 'password-error' : undefined}
                                    className={fieldCls(!!errors.password) + ' pr-14'}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShow((s) => !s)}
                                    aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                    aria-pressed={show}
                                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-stone-500 outline-none hover:bg-stone-100 hover:text-[#1B2420] focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60"
                                >
                                    {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </button>
                            </div>
                            {capsOn && <p role="status" className="text-sm font-medium text-stone-600">Caps Lock sedang aktif.</p>}
                            <FieldError id="password-error">{errors.password}</FieldError>
                        </div>

                        <label className="flex cursor-pointer select-none items-center gap-3 py-1">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="peer sr-only"
                            />
                            <span
                                aria-hidden="true"
                                className="relative h-6 w-11 shrink-0 rounded-full bg-stone-300 transition-colors peer-checked:bg-[#1B2420] peer-focus-visible:ring-4 peer-focus-visible:ring-[#F5B82E]/60 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
                            />
                            <span className="text-sm font-medium">Tetap masuk di perangkat ini</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#F5B82E] text-base font-bold text-[#1B2420] outline-none transition hover:bg-[#E8A91A] focus-visible:ring-4 focus-visible:ring-[#1B2420]/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {processing ? (
                                <>
                                    <LoaderCircle className="h-5 w-5 animate-spin motion-reduce:animate-none" />
                                    Memeriksa akun...
                                </>
                            ) : (
                                'Masuk'
                            )}
                        </button>
                    </form>

                    <Link
                        href="/dashboard"
                        className="mt-8 inline-flex items-center gap-2 rounded text-sm font-medium text-stone-600 outline-none hover:text-[#1B2420] focus-visible:ring-4 focus-visible:ring-[#F5B82E]/60"
                    >
                        <ArrowLeft className="h-4 w-4" /> Kembali ke beranda
                    </Link>
                </div>
            </main>
        </div>
    );
}

Login.layout = (page) => page;
