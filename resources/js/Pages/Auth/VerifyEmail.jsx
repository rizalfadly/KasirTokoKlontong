import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Verifikasi email" />

            <h1 className="text-3xl font-extrabold tracking-tight">Verifikasi email Anda</h1>
            <p className="mt-2 text-base text-stone-700">
                Terima kasih sudah mendaftar. Sebelum mulai, buka tautan verifikasi yang baru kami kirim ke email Anda.
                Belum menerimanya? Kami bisa kirim ulang.
            </p>

            {status === 'verification-link-sent' && (
                <div role="status" className="mt-5 rounded-xl bg-yolk/25 px-4 py-3 text-sm font-medium">
                    Tautan verifikasi baru sudah dikirim ke email yang Anda daftarkan.
                </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4">
                <PrimaryButton className="h-14 w-full text-base" disabled={processing}>
                    Kirim ulang email verifikasi
                </PrimaryButton>

                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="mx-auto flex min-h-11 items-center rounded-lg px-3 text-sm font-bold underline underline-offset-4 hover:text-stone-700"
                >
                    Keluar
                </Link>
            </form>
        </GuestLayout>
    );
}
