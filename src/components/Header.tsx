"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

const navLinks = [
  { href: "/", label: "首页" },
  { href: "/poems", label: "诗词" },
  { href: "/ci", label: "词" },
  { href: "/prose", label: "古文" },
  { href: "/authors", label: "作者" },
  { href: "/collections", label: "收藏" },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { language, toggleLanguage, convertText } = useLanguage();

  return (
    <header className="bg-white border-b border-[#e8e4de] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-[#8b4513]">
              {convertText("古诗词")}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors min-h-11 flex items-center ${
                  pathname === link.href
                    ? "text-[#8b4513]"
                    : "text-[#6b6b6b] hover:text-[#8b4513]"
                }`}
              >
                {convertText(link.label)}
              </Link>
            ))}
          </nav>

          {/* Language Toggle & Mobile Menu Button */}
          <div className="flex items-center gap-2">
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="px-3 py-2 text-sm font-medium text-[#6b6b6b] hover:text-[#8b4513] border border-[#e8e4de] rounded-lg hover:border-[#8b4513] transition-colors min-h-11 min-w-11"
              aria-label="Toggle language"
            >
              {language === "simplified" ? "繁體" : "简体"}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#6b6b6b] hover:text-[#8b4513] min-h-11 min-w-11 flex items-center justify-center"
              aria-label="Toggle menu"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#e8e4de] py-4">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    pathname === link.href
                      ? "bg-[#faf8f5] text-[#8b4513]"
                      : "text-[#6b6b6b] hover:bg-[#faf8f5] hover:text-[#8b4513]"
                  }`}
                >
                  {convertText(link.label)}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
