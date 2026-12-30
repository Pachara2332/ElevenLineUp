"use client";

import React, { useState } from "react";
import { ShareIcon, CheckIcon } from "@heroicons/react/24/outline";

export const ShareButton: React.FC = () => {
    const [copied, setCopied] = useState(false);

    const handleShare = () => {
        if (typeof window !== "undefined") {
            navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-2 px-5 min-h-[44px] bg-slate-900 hover:bg-slate-800 text-slate-100 font-semibold text-sm rounded-md transition-colors border border-slate-800 cursor-pointer"
        >
            {copied ? (
                <>
                    <CheckIcon className="w-4 h-4 text-emerald-400" />
                    <span>Copied Link</span>
                </>
            ) : (
                <>
                    <ShareIcon className="w-4 h-4 text-emerald-400" />
                    <span>Share Link</span>
                </>
            )}
        </button>
    );
};
