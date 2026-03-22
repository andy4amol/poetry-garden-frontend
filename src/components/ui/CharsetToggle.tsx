"use client";

import { usePreferencesStore, Charset } from "@/lib/store";

export default function CharsetToggle() {
  const { charset, setCharset } = usePreferencesStore();

  return (
    <div className="inline-flex rounded-lg border border-[#e8e4de] overflow-hidden">
      <button
        onClick={() => setCharset("simplified")}
        className={`px-3 py-1.5 text-sm font-medium transition-colors ${
          charset === "simplified"
            ? "bg-[#8b4513] text-white"
            : "bg-white text-[#6b6b6b] hover:text-[#8b4513]"
        }`}
      >
        简体
      </button>
      <button
        onClick={() => setCharset("traditional")}
        className={`px-3 py-1.5 text-sm font-medium transition-colors ${
          charset === "traditional"
            ? "bg-[#8b4513] text-white"
            : "bg-white text-[#6b6b6b] hover:text-[#8b4513]"
        }`}
      >
        繁体
      </button>
    </div>
  );
}
