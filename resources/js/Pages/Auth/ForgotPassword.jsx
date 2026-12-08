import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Lupa kata sandi" />

            <h1 className="text-3xl font-extrabold tracking-tight">Lupa kata sandi?</h1>
            <p className="mt-2 text-base text-stone-700">
                Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.
            </p>

            {status && (
                <div role="status" className="mt-5 rounded-xl bg-yolk/25 px-4 py-3 text-sm font-medium">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-5">
                <div className="space-y-2">
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="block w-full"
                        autoComplete="email"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                    <InputError message={errors.email} />
                </div>

                <PrimaryButton className="h-14 w-full text-base" disabled={processing}>
                    Kirim tautan reset
                </PrimaryButton>
            </form>
        </GuestLayout>
    );
}
