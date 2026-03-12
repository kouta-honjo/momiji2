"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLikes } from "@/lib/LikeContext";

const navItems = [
  { href: "/", label: "トップ" },
  { href: "/discover", label: "ディスカバリー" },
  { href: "/search", label: "検索" },
  { href: "/mylist", label: "マイリスト" },
  { href: "/manage", label: "履修管理" },
];

export default function Header() {
  const pathname = usePathname();
  const { likedCount } = useLikes();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="text-lg font-bold text-[#8B0000]">
          広大シラバス
        </Link>
        <nav className="flex gap-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#8B0000] text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.label}
                {item.href === "/mylist" && likedCount > 0 && (
                  <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-xs rounded-full bg-[#4CAF50] text-white">
                    {likedCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
