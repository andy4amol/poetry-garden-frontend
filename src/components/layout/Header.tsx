import Link from "next/link";
import { BookOpen, User } from "lucide-react";

export function Header() {
  return (
    <header className="bg-white/90 backdrop-blur-sm border-b border-ink-100 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-vermillion" />
            <span className="text-xl font-serif text-ink-800">诗词雅集</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/poems" className="text-ink-600 hover:text-vermillion transition-colors">
              诗词
            </Link>
            <Link href="/ci" className="text-ink-600 hover:text-vermillion transition-colors">
              词
            </Link>
            <Link href="/prose" className="text-ink-600 hover:text-vermillion transition-colors">
              古文
            </Link>
            <Link href="/authors" className="text-ink-600 hover:text-vermillion transition-colors">
              作者
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/collections" className="text-ink-600 hover:text-vermillion transition-colors">
              收藏
            </Link>
            <Link href="/login" className="flex items-center gap-1 text-ink-600 hover:text-vermillion transition-colors">
              <User className="w-4 h-4" />
              登录
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
