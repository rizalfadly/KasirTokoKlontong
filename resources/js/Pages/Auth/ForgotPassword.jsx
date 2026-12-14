import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Lupa kata sandi" />

            <style>{`
                @keyframes fp-rise {
                    from { opacity: 0; transform: translateY(18px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                @keyframes fp-float {
                    0%, 100% { transform: translateY(0) rotate(-4deg); }
                    50%      { transform: translateY(-10px) rotate(4deg); }
                }
                @keyframes fp-blob {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    50%      { transform: translate(14px, -18px) scale(1.12); }
                }
                @keyframes fp-shadow {
                    0%, 100% { transform: scaleX(1); opacity: .25; }
                    50%      { transform: scaleX(.7); opacity: .12; }
                }
                @keyframes fp-shimmer {
                    from { transform: translateX(-120%) skewX(-20deg); }
                    to   { transform: translateX(260%) skewX(-20deg); }
                }
                @keyframes fp-pop {
                    0%   { opacity: 0; transform: scale(.85); }
                    60%  { transform: scale(1.04); }
                    100% { opacity: 1; transform: scale(1); }
                }
                @keyframes fp-spin { to { transform: rotate(360deg); } }

                .fp-rise   { opacity: 0; animation: fp-rise .6s cubic-bezier(.2,.8,.2,1) forwards; }
                .fp-float  { animation: fp-float 4s ease-in-out infinite; }
                .fp-blob   { animation: fp-blob 9s ease-in-out infinite; }
                .fp-shadow { animation: fp-shadow 4s ease-in-out infinite; }
                .fp-pop    { animation: fp-pop .5s ease-out both; }
                .fp-spin   { animation: fp-spin .8s linear infinite; }
                .fp-btn::after {
                    content: '';
                    position: absolute;
                    inset: 0 auto 0 0;
                    width: 40%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,.55), transparent);
                    transform: translateX(-120%) skewX(-20deg);
                }
                .fp-btn:hover::after { animation: fp-shimmer .9s ease-in-out; }

                @media (prefers-reduced-motion: reduce) {
                    .fp-rise, .fp-float, .fp-blob, .fp-shadow, .fp-pop, .fp-spin,
                    .fp-btn:hover::after { animation: none; opacity: 1; }
                }
            `}</style>

            <div className="relative isolate overflow-hidden">
                {/* Dekorasi latar */}
                <div
                    aria-hidden="true"
                    className="fp-blob pointer-events-none absolute -right-16 -top-16 -z-10 h-48 w-48 rounded-full bg-yolk/30 blur-2xl"
                />
                <div
                    aria-hidden="true"
                    className="fp-blob pointer-events-none absolute -bottom-20 -left-16 -z-10 h-56 w-56 rounded-full bg-yolk/20 blur-3xl"
                    style={{ animationDelay: '-4s' }}
                />

                {/* Ikon telur + amplop */}
                <div className="fp-rise flex flex-col items-center" style={{ animationDelay: '0ms' }}>
                    <div className="fp-float relative">
                        <svg viewBox="0 0 80 100" className="h-24 w-20 drop-shadow-md" aria-hidden="true">
                            <defs>
                                <linearGradient id="eggShell" x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor="#fffdf7" />
                                    <stop offset="100%" stopColor="#f3e9d2" />
                                </linearGradient>
                            </defs>
                            <path
                                d="M40 4C20 4 6 44 6 64c0 20 15 32 34 32s34-12 34-32C74 44 60 4 40 4z"
                                fill="url(#eggShell)"
                                stroke="#e7d9b8"
                                strokeWidth="2"
                            />
                            <ellipse cx="28" cy="40" rx="6" ry="11" fill="#fff" opacity=".7" transform="rotate(-18 28 40)" />
                        </svg>
                        <div className="absolute -bottom-1 -right-4 grid h-10 w-10 place-items-center rounded-full bg-yolk shadow-lg ring-4 ring-white">
                            <svg viewBox="0 0 24 24" className="h-5 w-5 text-stone-900" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="5" width="18" height="14" rx="3" />
                                <path d="m4 7 8 6 8-6" />
                            </svg>
                        </div>
                    </div>
                    <div className="fp-shadow mt-2 h-2 w-16 rounded-full bg-stone-900/30 blur-sm" aria-hidden="true" />
                </div>

                <h1
                    className="fp-rise mt-6 text-center text-3xl font-extrabold tracking-tight"
                    style={{ animationDelay: '120ms' }}
                >
                    Lupa kata sandi?
                </h1>
                <p
                    className="fp-rise mx-auto mt-2 max-w-sm text-center text-base text-stone-700"
                    style={{ animationDelay: '220ms' }}
                >
                    Tenang, tidak apa-apa. Masukkan email akun Anda dan kami kirimkan tautan untuk membuat kata sandi baru.
                </p>

                {status && (
                    <div
                        role="status"
                        className="fp-pop mt-5 flex items-start gap-3 rounded-2xl bg-yolk/25 px-4 py-3 text-sm font-medium ring-1 ring-yolk/50"
                    >
                        <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="9" />
                            <path d="m8 12.5 2.5 2.5L16 9.5" />
                        </svg>
                        <span>{status}</span>
                    </div>
                )}

                <form onSubmit={submit} className="mt-6 space-y-5">
                    <div className="fp-rise space-y-2" style={{ animationDelay: '320ms' }}>
                        <InputLabel htmlFor="email" value="Email" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="block h-12 w-full rounded-xl transition-shadow duration-200 focus:shadow-[0_0_0_4px_rgba(250,204,21,.3)]"
                            autoComplete="email"
                            isFocused={true}
                            placeholder="nama@email.com"
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="fp-rise" style={{ animationDelay: '420ms' }}>
                        <PrimaryButton
                            className="fp-btn relative h-14 w-full justify-center overflow-hidden text-base transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[.98]"
                            disabled={processing}
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <svg className="fp-spin h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
                                        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                                    </svg>
                                    Mengirim...
                                </span>
                            ) : (
                                'Kirim tautan reset'
                            )}
                        </PrimaryButton>
                    </div>

                    <div className="fp-rise text-center" style={{ animationDelay: '520ms' }}>
                        <Link
                            href={route('login')}
                            className="group inline-flex items-center gap-1 text-sm font-semibold text-stone-700 transition-colors hover:text-stone-900"
                        >
                            <span className="transition-transform duration-200 group-hover:-translate-x-1">←</span>
                            Kembali ke halaman masuk
                        </Link>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}