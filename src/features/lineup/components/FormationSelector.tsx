"use client";

import React, { useState } from "react";
import { FORMATION_CATEGORIES } from "../stores/useLineupStore";
import { XMarkIcon, CheckIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";

interface FormationSelectorProps {
  currentFormation: string;
  onSelect: (formation: string) => void;
  onClose: () => void;
}

export const FormationSelector: React.FC<FormationSelectorProps> = ({
  currentFormation,
  onSelect,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("4 กองหลัง");

  const handleSelect = (formation: string) => {
    onSelect(formation);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center z-50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-xl shadow-md overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-white">เลือกแผนการเล่น</h2>
            <p className="text-slate-400 text-xs mt-0.5">
              แผนปัจจุบัน: <span className="font-semibold text-emerald-400">{currentFormation}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close formation selector"
            className="w-9 h-9 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/50">
          {Object.keys(FORMATION_CATEGORIES).map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={clsx(
                "flex-1 py-3 px-4 font-semibold text-xs transition-colors relative cursor-pointer",
                selectedCategory === category
                  ? "text-emerald-400 bg-slate-900"
                  : "text-slate-400 hover:text-white",
              )}
            >
              {category}
              {selectedCategory === category && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500" />
              )}
            </button>
          ))}
        </div>

        {/* Formation Grid */}
        <div className="p-6 max-h-[50vh] overflow-y-auto">
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
            {FORMATION_CATEGORIES[
              selectedCategory as keyof typeof FORMATION_CATEGORIES
            ].map((formation) => {
              const isSelected = currentFormation === formation;
              return (
                <button
                  type="button"
                  key={formation}
                  onClick={() => handleSelect(formation)}
                  className={clsx(
                    "relative py-3.5 px-3 rounded-md border font-semibold text-sm text-center transition-colors cursor-pointer",
                    isSelected
                      ? "bg-emerald-600 text-white border-emerald-500"
                      : "bg-slate-950/70 text-slate-200 border-slate-800 hover:border-slate-700 hover:bg-slate-800",
                  )}
                >
                  <span>{formation}</span>
                  {isSelected && (
                    <CheckIcon className="w-3.5 h-3.5 absolute top-1.5 right-1.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950/60 border-t border-slate-800 px-6 py-3 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-400">คลิกที่แผนเพื่อใช้งานทันที</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
          >
            ปิด
          </button>
        </div>
      </div>
    </div>
  );
};
