import React from 'react';
import { XMarkIcon, CheckCircleIcon, ExclamationCircleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

type AlertType = 'success' | 'error' | 'info';

interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    message: string;
    type?: AlertType;
    confirmText?: string;
    onConfirm?: () => void;
}

export default function AlertModal({
    isOpen,
    onClose,
    title,
    message,
    type = 'info',
    confirmText = 'OK',
    onConfirm
}: AlertModalProps) {
    if (!isOpen) return null;

    const handleConfirm = () => {
        if (onConfirm) onConfirm();
        onClose();
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircleIcon className="w-7 h-7 text-emerald-400" />;
            case 'error':
                return <ExclamationCircleIcon className="w-7 h-7 text-rose-400" />;
            case 'info':
            default:
                return <InformationCircleIcon className="w-7 h-7 text-slate-300" />;
        }
    };

    const getIconWrap = () => {
        switch (type) {
            case 'success':
                return 'bg-emerald-500/10 border-emerald-500/25';
            case 'error':
                return 'bg-rose-500/10 border-rose-500/25';
            case 'info':
            default:
                return 'bg-slate-800 border-slate-700';
        }
    };

    const getButtonColor = () => {
        switch (type) {
            case 'error':
                return 'bg-rose-600 hover:bg-rose-500 text-white';
            case 'success':
            case 'info':
            default:
                return 'bg-emerald-600 hover:bg-emerald-500 text-white';
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-950/75"
                onClick={onClose}
            />

            <div
                role="dialog"
                aria-modal="true"
                className="relative bg-slate-900 rounded-xl shadow-md w-full max-w-sm p-6 border border-slate-800"
            >
                <button
                    onClick={onClose}
                    aria-label="Close modal"
                    className="absolute top-4 right-4 p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                    <XMarkIcon className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center">
                    <div className={`mb-4 w-12 h-12 rounded-full border flex items-center justify-center ${getIconWrap()}`}>
                        {getIcon()}
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">
                        {title}
                    </h3>

                    <p className="text-sm text-slate-300 mb-6 leading-relaxed whitespace-pre-line break-words">
                        {message}
                    </p>

                    <button
                        onClick={handleConfirm}
                        className={`w-full min-h-[44px] py-2.5 px-4 rounded-md font-semibold text-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${getButtonColor()}`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
