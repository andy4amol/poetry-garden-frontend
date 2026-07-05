"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  defaultValue?: string;
}

export default function SearchBar({ initialValue = "", defaultValue = "", placeholder = "搜索诗词、作者..." }: SearchBarProps) {
  const [query, setQuery] = useState(initialValue || defaultValue);
  const router = useRouter();
  const { convertText } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={convertText(placeholder)}
          className="w-full px-6 py-4 text-lg bg-white border-2 border-[#e8e4de] rounded-full focus:border-[#8b4513] focus:outline-none transition-colors placeholder:text-[#9ca3af]"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-[#8b4513] text-white rounded-full hover:bg-[#6d3610] transition-colors"
        >
          {convertText("搜索")}
        </button>
      </div>
    </form>
  );
}
