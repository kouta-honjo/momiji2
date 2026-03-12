"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { courses, getFaculties } from "@/lib/courses";
import { useLikes } from "@/lib/LikeContext";
import type { Course } from "@/lib/types";

const TERMS = ["前期", "後期", "通年"];
const DAYS = ["月", "火", "水", "木", "金", "集中"];
const CREDITS = ["1.0", "2.0"];

function StarRating({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="text-yellow-400 text-sm">
      {Array.from({ length: max }, (_, i) => (
        <span key={i}>{i < value ? "★" : "☆"}</span>
      ))}
    </span>
  );
}

function CourseListCard({ course }: { course: Course }) {
  const { isLiked, toggleLike } = useLikes();
  const liked = isLiked(course.id);
  // Mock ratings
  const easiness = ((course.id.charCodeAt(3) % 5) + 1);
  const satisfaction = ((course.id.charCodeAt(4) % 5) + 1);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs bg-[#8B0000] text-white px-2 py-0.5 rounded-full">
          {course.faculty}
        </span>
        <button
          onClick={() => toggleLike(course.id)}
          className={`text-xl transition-colors ${
            liked ? "text-[#4CAF50]" : "text-gray-300 hover:text-[#4CAF50]"
          }`}
        >
          ♥
        </button>
      </div>
      <Link href={`/courses/${course.id}`}>
        <h3 className="font-bold text-gray-800 text-sm leading-snug mb-1 hover:text-[#8B0000] transition-colors">
          {course.name}
        </h3>
      </Link>
      <p className="text-xs text-gray-500 mb-2">{course.instructor}</p>
      <div className="text-xs text-gray-500 space-y-0.5 mb-3">
        <p>{course.schedule} / {course.credits}単位</p>
        <p>{course.term}</p>
      </div>
      <div className="flex gap-4 text-xs">
        <span>
          楽単度 <StarRating value={easiness} />
        </span>
        <span>
          満足度 <StarRating value={satisfaction} />
        </span>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedCredits, setSelectedCredits] = useState<string | null>(null);
  const [selectedFaculty, setSelectedFaculty] = useState<string | null>(null);

  const faculties = useMemo(() => getFaculties(), []);

  const filtered = useMemo(() => {
    let result = courses;

    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.instructor.toLowerCase().includes(q) ||
          c.keywords.toLowerCase().includes(q)
      );
    }

    if (selectedTerm) {
      result = result.filter((c) => c.term.includes(selectedTerm));
    }

    if (selectedDay) {
      result = result.filter((c) => c.schedule.includes(selectedDay));
    }

    if (selectedCredits) {
      result = result.filter((c) => c.credits === selectedCredits);
    }

    if (selectedFaculty) {
      result = result.filter((c) => c.faculty.includes(selectedFaculty));
    }

    return result;
  }, [query, selectedTerm, selectedDay, selectedCredits, selectedFaculty]);

  const toggleFilter = (
    current: string | null,
    value: string,
    setter: (v: string | null) => void
  ) => {
    setter(current === value ? null : value);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Search bar */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="科目名・教員名・キーワードで検索..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000] focus:border-transparent text-sm"
        />
      </div>

      {/* Filters */}
      <div className="space-y-2 mb-6 overflow-x-auto no-scrollbar">
        {/* Faculty */}
        <div className="flex gap-2 flex-wrap">
          <span className="text-xs text-gray-500 py-1 shrink-0">学部:</span>
          <select
            className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white"
            value={selectedFaculty || ""}
            onChange={(e) =>
              setSelectedFaculty(e.target.value || null)
            }
          >
            <option value="">全学部</option>
            {faculties.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        {/* Term */}
        <div className="flex gap-1.5 items-center flex-wrap">
          <span className="text-xs text-gray-500 shrink-0">開設期:</span>
          {TERMS.map((t) => (
            <button
              key={t}
              onClick={() => toggleFilter(selectedTerm, t, setSelectedTerm)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                selectedTerm === t
                  ? "bg-[#8B0000] text-white border-[#8B0000]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Day */}
        <div className="flex gap-1.5 items-center flex-wrap">
          <span className="text-xs text-gray-500 shrink-0">曜日:</span>
          {DAYS.map((d) => (
            <button
              key={d}
              onClick={() => toggleFilter(selectedDay, d, setSelectedDay)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                selectedDay === d
                  ? "bg-[#8B0000] text-white border-[#8B0000]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Credits */}
        <div className="flex gap-1.5 items-center flex-wrap">
          <span className="text-xs text-gray-500 shrink-0">単位:</span>
          {CREDITS.map((c) => (
            <button
              key={c}
              onClick={() =>
                toggleFilter(selectedCredits, c, setSelectedCredits)
              }
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                selectedCredits === c
                  ? "bg-[#8B0000] text-white border-[#8B0000]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-4">
        {filtered.length} 件の講義が見つかりました
      </p>

      {/* Results grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, 30).map((course) => (
          <CourseListCard key={course.id} course={course} />
        ))}
      </div>

      {filtered.length > 30 && (
        <p className="text-center text-sm text-gray-400 mt-6">
          上位30件を表示中。検索条件を絞ってください。
        </p>
      )}
    </div>
  );
}
