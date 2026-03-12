"use client";

import Link from "next/link";
import { useUser } from "@/lib/UserContext";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface CategoryCard {
  name: string;
  course_count: number;
  sample_keywords: string[];
}

const MOCK_CATEGORIES: CategoryCard[] = [
  { name: "専門的教育科目", course_count: 0, sample_keywords: [] },
  { name: "教養教育科目（昼）", course_count: 0, sample_keywords: [] },
  { name: "外国語科目", course_count: 0, sample_keywords: [] },
  { name: "健康スポーツ科目", course_count: 0, sample_keywords: [] },
];

function getCategoryColor(name: string): string {
  if (name.includes("専門")) return "bg-[#8B0000]";
  if (name.includes("教養")) return "bg-[#1a3a5c]";
  if (name.includes("外国語") || name.includes("語学")) return "bg-[#1a5c2a]";
  return "bg-gray-600";
}

export default function Home() {
  const { isRegistered, userProfile } = useUser();
  const [categories, setCategories] = useState<CategoryCard[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);

  useEffect(() => {
    if (!isRegistered || !userProfile) return;

    let cancelled = false;
    setLoadingCards(true);

    fetch(`${API_BASE}/api/requirements/${encodeURIComponent(userProfile.faculty)}`)
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setCategories(data.categories ?? []);
      })
      .catch(() => {
        if (!cancelled) setCategories(MOCK_CATEGORIES);
      })
      .finally(() => {
        if (!cancelled) setLoadingCards(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isRegistered, userProfile]);

  return (
    <div className="flex flex-col items-center min-h-[calc(100vh-56px)] px-4 py-6">
      {/* Registration banner */}
      {!isRegistered && (
        <Link
          href="/register"
          className="w-full max-w-xl mb-6 bg-[#8B0000]/5 border border-[#8B0000]/20 rounded-xl p-4 flex items-center gap-3 hover:bg-[#8B0000]/10 transition-colors"
        >
          <span className="text-2xl">🎓</span>
          <div>
            <p className="text-sm font-medium text-[#8B0000]">
              プロフィールを登録して、あなたに合った講義を見つけよう
            </p>
            <p className="text-xs text-gray-500">
              学部・学科・学年を登録すると履修管理が使えます
            </p>
          </div>
        </Link>
      )}

      {/* Curriculum cards for registered users */}
      {isRegistered && userProfile && (
        <div className="w-full max-w-2xl mb-8">
          <div className="mb-4">
            <p className="text-sm text-gray-500">
              {userProfile.faculty} / {userProfile.department} / {userProfile.year}年生
            </p>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">履修カード</h2>
          {loadingCards ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-28 rounded-xl bg-gray-200 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/ranking?category=${encodeURIComponent(cat.name)}&faculty=${encodeURIComponent(userProfile.faculty)}`}
                  className={`${getCategoryColor(cat.name)} rounded-xl p-4 text-white hover:opacity-90 transition-opacity flex flex-col justify-between min-h-[7rem]`}
                >
                  <span className="text-sm font-bold leading-tight">
                    {cat.name}
                  </span>
                  <div className="flex items-end justify-between mt-2">
                    <span className="text-xs opacity-80">
                      {cat.course_count > 0
                        ? `${cat.course_count}講義`
                        : ""}
                    </span>
                    <span className="text-lg opacity-70">→</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-[#8B0000] mb-2">広大シラバス</h1>
        <p className="text-gray-500 text-lg">
          広島大学シラバス口コミサイト
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl w-full">
        <Link
          href="/discover"
          className="group flex flex-col items-center justify-center bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-8 border border-gray-100 hover:border-[#4CAF50]"
        >
          <span className="text-5xl mb-4">💡</span>
          <span className="text-xl font-bold text-gray-800 group-hover:text-[#4CAF50] transition-colors">
            ディスカバリー
          </span>
          <span className="text-sm text-gray-500 mt-2 text-center">
            スワイプで講義を探索
          </span>
        </Link>

        <Link
          href="/search"
          className="group flex flex-col items-center justify-center bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-8 border border-gray-100 hover:border-[#8B0000]"
        >
          <span className="text-5xl mb-4">🔍</span>
          <span className="text-xl font-bold text-gray-800 group-hover:text-[#8B0000] transition-colors">
            検索
          </span>
          <span className="text-sm text-gray-500 mt-2 text-center">
            キーワードで講義を検索
          </span>
        </Link>

        <Link
          href="/manage"
          className="group flex flex-col items-center justify-center bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-8 border border-gray-100 hover:border-[#2196F3]"
        >
          <span className="text-5xl mb-4">📊</span>
          <span className="text-xl font-bold text-gray-800 group-hover:text-[#2196F3] transition-colors">
            履修管理
          </span>
          <span className="text-sm text-gray-500 mt-2 text-center">
            単位の取得状況を管理
          </span>
        </Link>
      </div>

      <Link
        href="/mylist"
        className="mt-8 text-[#8B0000] hover:underline text-sm"
      >
        マイリストを見る →
      </Link>
    </div>
  );
}
