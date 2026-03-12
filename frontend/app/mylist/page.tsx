"use client";

import Link from "next/link";
import { useLikes } from "@/lib/LikeContext";
import { courses } from "@/lib/courses";
import type { Course } from "@/lib/types";

function formatDate() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

function exportCSV(likedCourses: Course[]) {
  const header = "講義コード,授業科目名,担当教員名,開設期,曜日・時限,単位数";
  const rows = likedCourses.map(
    (c) =>
      `"${c.id}","${c.name}","${c.instructor}","${c.term}","${c.schedule}","${c.credits}"`
  );
  const csv = "\uFEFF" + [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `履修候補_${formatDate()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function MyListPage() {
  const { likedIds, removeLike } = useLikes();

  const likedCourses = courses.filter((c) => likedIds.has(c.id));

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">マイリスト</h1>
        {likedCourses.length > 0 && (
          <button
            onClick={() => exportCSV(likedCourses)}
            className="bg-[#8B0000] text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-[#6B0000] transition-colors"
          >
            履修候補をエクスポート
          </button>
        )}
      </div>

      {likedCourses.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg mb-4">
            まだ講義が追加されていません
          </p>
          <Link
            href="/discover"
            className="text-[#8B0000] hover:underline text-sm"
          >
            ディスカバリーで講義を探す →
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {likedCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-start justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <Link href={`/courses/${course.id}`}>
                    <h3 className="font-bold text-gray-800 text-sm hover:text-[#8B0000] transition-colors">
                      {course.name}
                    </h3>
                  </Link>
                  <p className="text-xs text-gray-500 mt-1">
                    {course.instructor}
                  </p>
                  <div className="text-xs text-gray-400 mt-1 space-x-2">
                    <span>{course.schedule}</span>
                    <span>{course.credits}単位</span>
                    <span>{course.term}</span>
                  </div>
                </div>
                <button
                  onClick={() => removeLike(course.id)}
                  className="text-sm text-red-400 hover:text-red-600 shrink-0 px-2 py-1"
                >
                  外す
                </button>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-400 text-center mt-6">
            時間割のバッティングはExcelで確認してください
          </p>
        </>
      )}
    </div>
  );
}
