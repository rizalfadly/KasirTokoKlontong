import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout>
            <Head title="Konfirmasi kata sandi" />

            <h1 className="text-3xl font-extrabold tracking-tight">Konfirmasi kata sandi</h1>
            <p className="mt-2 text-base text-stone-700">
                Ini area yang dilindungi. Masukkan kata sandi Anda untuk melanjutkan.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-5">
                <div className="space-y-2">
                    <InputLabel htmlFor="password" value="Kata sandi" />
                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="block w-full"
                        autoComplete="current-password"
                        isFocused={true}
                        onChange={(e) => setData('password', e.target.value)}
                    />
                    <InputError message={errors.password} />
                </div>

                <PrimaryButton className="h-14 w-full text-base" disabled={processing}>
                    Konfirmasi
                </PrimaryButton>
            </form>
        </GuestLayout>
    );
}
