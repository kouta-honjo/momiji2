"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { useLikes } from "@/lib/LikeContext";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

interface RankedCourse {
  rank: number;
  course_code: string;
  授業科目名: string;
  担当教員名: string;
  開講部局: string;
  科目区分: string;
  "曜日・時限": string;
  単位数: string;
  like_count: number;
}

function getRankStyle(rank: number): string {
  if (rank === 1) return "bg-yellow-400 text-white";
  if (rank === 2) return "bg-gray-300 text-white";
  if (rank === 3) return "bg-amber-600 text-white";
  return "bg-gray-100 text-gray-500";
}

function RankingContent() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category") ?? "";
  const faculty = searchParams.get("faculty") ?? "";
  const { isLiked, toggleLike } = useLikes();

  const [ranking, setRanking] = useState<RankedCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (faculty) params.set("faculty", faculty);
    params.set("limit", "50");

    fetch(`${API_BASE}/api/ranking?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setRanking(data.ranking ?? []);
      })
      .catch(() => {
        if (!cancelled) setRanking([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, faculty]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/"
          className="text-gray-500 hover:text-gray-800 transition-colors text-sm flex items-center gap-1"
        >
          <span>←</span> ホーム
        </Link>
      </div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {category ? `${category}のランキング` : "ランキング"}
      </h1>

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4 animate-pulse"
            >
              <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && ranking.length === 0 && (
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">講義が見つかりませんでした</p>
        </div>
      )}

      {/* Ranking list */}
      {!loading && ranking.length > 0 && (
        <div className="space-y-3">
          {ranking.map((course) => {
            const liked = isLiked(course.course_code);
            return (
              <div
                key={course.course_code}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-start gap-3 hover:shadow-md transition-shadow"
              >
                {/* Rank badge */}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${getRankStyle(course.rank)}`}
                >
                  {course.rank}
                </div>

                {/* Course info */}
                <Link
                  href={`/courses/${course.course_code}`}
                  className="flex-1 min-w-0"
                >
                  <p className="font-bold text-gray-800 truncate">
                    {course.授業科目名}
                  </p>
                  <p className="text-sm text-gray-500 truncate">
                    {course.担当教員名} / {course.開講部局}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {course["曜日・時限"] && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                        {course["曜日・時限"]}
                      </span>
                    )}
                    {course.単位数 && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                        {course.単位数}単位
                      </span>
                    )}
                  </div>
                </Link>

                {/* Like button */}
                <button
                  onClick={() => toggleLike(course.course_code)}
                  className="shrink-0 flex flex-col items-center gap-0.5"
                >
                  <span
                    className={`text-xl ${liked ? "text-red-500" : "text-gray-300"}`}
                  >
                    {liked ? "♥" : "♡"}
                  </span>
                  {course.like_count > 0 && (
                    <span className="text-xs text-gray-400">
                      {course.like_count}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function RankingPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse mb-6" />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex gap-4 animate-pulse"
              >
                <div className="w-10 h-10 rounded-full bg-gray-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <RankingContent />
    </Suspense>
  );
}
