"use client";

import { Poem } from "@/lib/api";

interface ClassicalCardProps {
  poem: Poem;
  onClick: () => void;
  isExpanded: boolean;
}

export default function ClassicalCard({ poem, onClick, isExpanded }: ClassicalCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left bg-white border rounded-lg p-4 transition-all duration-300 hover:shadow-md ${
        isExpanded
          ? "border-[#8b4513] shadow-md"
          : "border-[#e8e4de] hover:border-[#d4a574]"
      }`}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[#2d2a26]">{poem.title}</h3>
        <svg
          className={`w-5 h-5 text-[#6b6b6b] transition-transform duration-300 ${
            isExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
      {poem.chapter && (
        <p className="text-sm text-[#6b6b6b] mt-1">{poem.chapter}</p>
      )}
      <p className="text-xs text-[#9ca3af] mt-2">
        {poem.author || "佚名"}
      </p>
    </button>
  );
}
