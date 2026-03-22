"use client";

import { usePreferencesStore, FontSize } from "@/lib/store";

const fontSizeLabels: Record<FontSize, string> = {
  small: "小",
  medium: "中",
  large: "大",
};

export default function FontSizeControl() {
  const { fontSize, setFontSize } = usePreferencesStore();

  return (
    <div className="inline-flex rounded-lg border border-[#e8e4de] overflow-hidden">
      {(["small", "medium", "large"] as FontSize[]).map((size) => (
        <button
          key={size}
          onClick={() => setFontSize(size)}
          className={`px-3 py-1.5 text-sm font-medium transition-colors ${
            fontSize === size
              ? "bg-[#8b4513] text-white"
              : "bg-white text-[#6b6b6b] hover:text-[#8b4513]"
          }`}
        >
          {fontSizeLabels[size]}
        </button>
      ))}
    </div>
  );
}
