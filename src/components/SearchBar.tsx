"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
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
          className="w-full rounded-full border-2 border-[#e8e4de] bg-white py-4 pl-5 pr-16 text-base transition-colors placeholder:text-[#9ca3af] focus:border-[#8b4513] focus:outline-none sm:pl-6 sm:pr-28 sm:text-lg"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#8b4513] px-3 text-white transition-colors hover:bg-[#6d3610] sm:px-6"
          aria-label={convertText("搜索")}
        >
          <Search className="h-4 w-4 sm:hidden" />
          <span className="hidden sm:inline">{convertText("搜索")}</span>
        </button>
      </div>
    </form>
  );
}
