import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

const DialogContext = createContext(null);

const TONES = {
    info: { icon: Info, box: 'bg-stone-100 text-ink', btn: 'bg-ink text-paper hover:bg-black' },
    warning: { icon: AlertTriangle, box: 'bg-yolk/25 text-ink', btn: 'bg-yolk text-ink hover:bg-yolk-dark' },
    danger: { icon: XCircle, box: 'bg-rust/10 text-rust', btn: 'bg-rust text-white hover:bg-red-800' },
    success: { icon: CheckCircle2, box: 'bg-stone-100 text-ink', btn: 'bg-ink text-paper hover:bg-black' },
};

export function DialogProvider({ children }) {
    const [dlg, setDlg] = useState(null);
    const [isVisible, setIsVisible] = useState(false);
    const resolver = useRef(null);

    const open = useCallback(
        (opts) =>
            new Promise((resolve) => {
                resolver.current = resolve;
                setDlg(opts);
                // Gunakan setTimeout kecil agar React sempat merender elemen dalam posisi awal (opacity 0) 
                // sebelum diubah ke true untuk memicu animasi transisi CSS.
                setTimeout(() => setIsVisible(true), 10);
            }),
        [],
    );

    const close = (result) => {
        setIsVisible(false); // Picu animasi keluar
        setTimeout(() => {
            resolver.current?.(result);
            resolver.current = null;
            setDlg(null);
        }, 200); // Harus sinkron dengan durasi transition (200ms)
    };

    const api = {
        alert: (message, o = {}) =>
            open({ kind: 'alert', message, title: o.title ?? 'Pemberitahuan', tone: o.tone ?? 'info', okText: o.okText ?? 'OK' }),
        confirm: (message, o = {}) =>
            open({
                kind: 'confirm',
                message,
                title: o.title ?? 'Konfirmasi',
                tone: o.tone ?? 'warning',
                okText: o.okText ?? 'Ya, lanjut',
                cancelText: o.cancelText ?? 'Batal',
            }),
    };

    useEffect(() => {
        if (!dlg) return;
        const onKey = (e) => {
            if (e.key === 'Escape') close(dlg.kind === 'confirm' ? false : true);
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [dlg]);

    const tone = dlg ? TONES[dlg.tone] ?? TONES.info : null;

    return (
        <DialogContext.Provider value={api}>
            {children}

            {dlg && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 print:hidden">
                    {/* Backdrop dengan animasi fade */}
                    <div 
                        className={`absolute inset-0 bg-ink/60 transition-opacity duration-200 ease-out ${
                            isVisible ? 'opacity-100' : 'opacity-0'
                        }`}
                        onClick={() => close(dlg.kind === 'confirm' ? false : true)}
                    />

                    {/* Kotak Dialog dengan animasi scale & fade */}
                    <div
                        role={dlg.kind === 'confirm' ? 'alertdialog' : 'dialog'}
                        aria-modal="true"
                        aria-labelledby="dialog-title"
                        aria-describedby="dialog-message"
                        className={`relative w-full max-w-sm rounded-2xl bg-white p-6 transition-all duration-200 ease-out ${
                            isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2'
                        }`}
                    >
                        <div className="flex items-start gap-3">
                            <div className={'flex h-10 w-10 shrink-0 items-center justify-center rounded-full ' + tone.box}>
                                <tone.icon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                                <h2 id="dialog-title" className="text-lg font-bold text-ink">{dlg.title}</h2>
                                <p id="dialog-message" className="mt-1 whitespace-pre-line text-base text-stone-700">{dlg.message}</p>
                            </div>
                        </div>

                        <div className="mt-5 flex gap-3">
                            {dlg.kind === 'confirm' && (
                                <button
                                    type="button"
                                    autoFocus={dlg.tone === 'danger'} // tindakan berbahaya: fokus awal di Batal
                                    onClick={() => close(false)}
                                    className="min-h-12 flex-1 rounded-xl border-2 border-stone-300 bg-white font-bold text-ink transition-colors hover:border-ink"
                                >
                                    {dlg.cancelText}
                                </button>
                            )}
                            <button
                                type="button"
                                autoFocus={dlg.tone !== 'danger'}
                                onClick={() => close(true)}
                                className={'min-h-12 flex-1 rounded-xl font-bold transition-colors active:scale-[0.98] ' + tone.btn}
                            >
                                {dlg.okText}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DialogContext.Provider>
    );
}

export const useDialog = () => useContext(DialogContext);