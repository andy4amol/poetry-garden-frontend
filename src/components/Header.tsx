"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Compass, Library, Menu, Search, UserRound, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const navLinks = [
  { href: "/discover", label: "发现", icon: Compass },
  { href: "/poems", label: "诗词", icon: BookOpen },
  { href: "/classical", label: "典籍", icon: Library },
  { href: "/collections", label: "我的", icon: UserRound },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { language, toggleLanguage, convertText } = useLanguage();

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <header className="bg-white/95 border-b border-[#e8e4de] sticky top-0 z-50 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8b4513] text-white">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold text-[#2d2a26] whitespace-nowrap">
              {convertText("诗词花园")}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors min-h-11 px-3 rounded-lg flex items-center gap-2 ${
                  isActive(link.href)
                    ? "bg-[#faf8f5] text-[#8b4513]"
                    : "text-[#6b6b6b] hover:bg-[#faf8f5] hover:text-[#8b4513]"
                }`}
              >
                <link.icon className="h-4 w-4" />
                {convertText(link.label)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/search?q=春"
              className="hidden sm:flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#e8e4de] text-[#6b6b6b] hover:border-[#8b4513] hover:text-[#8b4513]"
              aria-label="搜索"
              title={convertText("搜索")}
            >
              <Search className="h-4 w-4" />
            </Link>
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
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#e8e4de] py-4">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 text-sm font-medium rounded-lg transition-colors flex items-center gap-3 ${
                    isActive(link.href)
                      ? "bg-[#faf8f5] text-[#8b4513]"
                      : "text-[#6b6b6b] hover:bg-[#faf8f5] hover:text-[#8b4513]"
                  }`}
                >
                  <link.icon className="h-4 w-4" />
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
