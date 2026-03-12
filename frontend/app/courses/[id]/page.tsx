"use client";

import { use, useState, useMemo } from "react";
import Link from "next/link";
import { getCourse, getReviews } from "@/lib/courses";
import { useLikes } from "@/lib/LikeContext";
import type { Review } from "@/lib/types";

function Gauge({
  label,
  value,
  max = 5,
}: {
  label: string;
  value: number;
  max?: number;
}) {
  const pct = (value / max) * 100;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-gray-600 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#8B0000] rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-gray-500 w-8 text-right font-medium">
        {value.toFixed(1)}
      </span>
    </div>
  );
}

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-3 text-left"
      >
        <span className="font-bold text-gray-800 text-sm">{title}</span>
        <span className="text-gray-400 text-xs">{open ? "▲" : "▼"}</span>
      </button>
      {open && (
        <div className="pb-4 text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
          {children}
        </div>
      )}
    </div>
  );
}

function ReviewModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (review: Omit<Review, "id" | "courseId">) => void;
}) {
  const [easiness, setEasiness] = useState(3);
  const [satisfaction, setSatisfaction] = useState(3);
  const [attendance, setAttendance] = useState(3);
  const [comment, setComment] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      easiness,
      satisfaction,
      attendance,
      comment,
      createdAt: new Date().toISOString().split("T")[0],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
        <h3 className="text-lg font-bold text-gray-800 mb-4">口コミを書く</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { label: "楽単度", value: easiness, setter: setEasiness },
            { label: "満足度", value: satisfaction, setter: setSatisfaction },
            { label: "出席必要度", value: attendance, setter: setAttendance },
          ].map(({ label, value, setter }) => (
            <div key={label}>
              <label className="text-sm text-gray-600 block mb-1">
                {label}: {value}
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={value}
                onChange={(e) => setter(Number(e.target.value))}
                className="w-full accent-[#8B0000]"
              />
            </div>
          ))}
          <div>
            <label className="text-sm text-gray-600 block mb-1">
              コメント
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B0000]"
              placeholder="授業の感想を書いてください..."
              required
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-[#8B0000] text-white text-sm font-medium hover:bg-[#6B0000]"
            >
              投稿する
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const course = getCourse(id);
  const { isLiked, toggleLike } = useLikes();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [localReviews, setLocalReviews] = useState<Review[]>([]);

  const baseReviews = useMemo(
    () => (course ? getReviews(course.id) : []),
    [course]
  );
  const allReviews = [...baseReviews, ...localReviews];

  const avgEasiness =
    allReviews.reduce((s, r) => s + r.easiness, 0) / allReviews.length || 0;
  const avgSatisfaction =
    allReviews.reduce((s, r) => s + r.satisfaction, 0) / allReviews.length || 0;
  const avgAttendance =
    allReviews.reduce((s, r) => s + r.attendance, 0) / allReviews.length || 0;

  if (!course) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-4">講義が見つかりません</p>
          <Link href="/search" className="text-[#8B0000] hover:underline">
            検索に戻る
          </Link>
        </div>
      </div>
    );
  }

  const liked = isLiked(course.id);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="mb-6">
        <span className="inline-block bg-[#8B0000] text-white text-xs font-medium px-3 py-1 rounded-full mb-3">
          {course.faculty}
        </span>
        <h1 className="text-2xl font-bold text-gray-900 leading-tight mb-1">
          {course.name}
        </h1>
        <p className="text-sm text-gray-500 mb-2">{course.instructor}</p>
        <div className="flex gap-4 text-sm text-gray-500">
          <span>📅 {course.schedule}</span>
          <span>🎓 {course.credits} 単位</span>
          <span>🗣 {course.language}</span>
        </div>
      </div>

      {/* Syllabus sections */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <Section title="授業の目標・概要">
          {course.overview || "情報なし"}
        </Section>
        <Section title="キーワード">
          {course.keywords || "情報なし"}
        </Section>
        <Section title="科目区分">{course.category || "情報なし"}</Section>
        <Section title="シラバス原文" defaultOpen={false}>
          <a
            href={course.syllabusUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8B0000] hover:underline"
          >
            もみじでシラバスを見る ↗
          </a>
        </Section>
      </div>

      {/* Reviews section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h2 className="font-bold text-gray-800 text-lg mb-4">口コミ</h2>

        {/* Average scores */}
        <div className="space-y-2 mb-6">
          <Gauge label="楽単度" value={avgEasiness} />
          <Gauge label="満足度" value={avgSatisfaction} />
          <Gauge label="出席必要度" value={avgAttendance} />
        </div>

        {/* Review list */}
        <div className="space-y-3 mb-4">
          {allReviews.map((review) => (
            <div
              key={review.id}
              className="border border-gray-100 rounded-lg p-3"
            >
              <div className="flex gap-3 text-xs text-gray-400 mb-2">
                <span>楽単{review.easiness}</span>
                <span>満足{review.satisfaction}</span>
                <span>出席{review.attendance}</span>
                <span className="ml-auto">{review.createdAt}</span>
              </div>
              <p className="text-sm text-gray-600">{review.comment}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => setShowReviewModal(true)}
          className="w-full py-2 rounded-lg border-2 border-dashed border-gray-200 text-gray-500 text-sm hover:border-[#8B0000] hover:text-[#8B0000] transition-colors"
        >
          口コミを書く
        </button>
      </div>

      {/* Fixed footer like button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-40">
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => toggleLike(course.id)}
            className={`w-full py-3 rounded-xl font-bold text-lg transition-all ${
              liked
                ? "bg-[#4CAF50] text-white"
                : "bg-white border-2 border-[#4CAF50] text-[#4CAF50] hover:bg-[#4CAF50] hover:text-white"
            }`}
          >
            {liked ? "♥ LIKEしました" : "♥ LIKE"}
          </button>
        </div>
      </div>

      {/* Review modal */}
      {showReviewModal && (
        <ReviewModal
          onClose={() => setShowReviewModal(false)}
          onSubmit={(review) => {
            setLocalReviews((prev) => [
              ...prev,
              {
                ...review,
                id: `local-${Date.now()}`,
                courseId: course.id,
              },
            ]);
            setShowReviewModal(false);
          }}
        />
      )}
    </div>
  );
}
