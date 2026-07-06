"use client";

import Link from "next/link";
import { Dynasty } from "@/lib/api";

interface DynastyFilterProps {
  currentDynasty: string;
  dynasties: Dynasty[];
  baseUrl: string;
}

export default function DynastyFilter({
  currentDynasty,
  dynasties,
  baseUrl,
}: DynastyFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={baseUrl}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
          !currentDynasty
            ? "bg-[#8b4513] text-white"
            : "bg-[#faf8f5] text-[#6b6b6b] hover:bg-[#e8e4de]"
        }`}
      >
        全部
      </Link>
      {dynasties.map((dynasty) => (
        <Link
          key={dynasty.id}
          href={`${baseUrl}?dynasty=${encodeURIComponent(dynasty.name)}`}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            currentDynasty === dynasty.name
              ? "bg-[#8b4513] text-white"
              : "bg-[#faf8f5] text-[#6b6b6b] hover:bg-[#e8e4de]"
          }`}
        >
          {dynasty.name_zh}
        </Link>
      ))}
    </div>
  );
}
