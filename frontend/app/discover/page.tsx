"use client";

import { useState, useCallback, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type PanInfo,
} from "framer-motion";
import Link from "next/link";
import { courses } from "@/lib/courses";
import { useLikes } from "@/lib/LikeContext";
import type { Course } from "@/lib/types";

const SWIPE_THRESHOLD = 100;
const VISIBLE_CARDS = 3;

function SwipeCard({
  course,
  isTop,
  stackIndex,
  onSwipe,
}: {
  course: Course;
  isTop: boolean;
  stackIndex: number;
  onSwipe: (direction: "left" | "right") => void;
}) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-20, 20]);
  const likeOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const nopeOpacity = useTransform(x, [-SWIPE_THRESHOLD, 0], [1, 0]);

  const scale = 1 - stackIndex * 0.05;
  const translateY = stackIndex * 8;

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > SWIPE_THRESHOLD) {
      const direction = info.offset.x > 0 ? "right" : "left";
      const flyTo = direction === "right" ? 500 : -500;
      animate(x, flyTo, { duration: 0.3 });
      setTimeout(() => onSwipe(direction), 300);
    } else {
      animate(x, 0, { type: "spring", stiffness: 500, damping: 30 });
    }
  };

  const keywords = course.keywords
    ? course.keywords.split(",").map((k) => k.trim()).filter(Boolean).slice(0, 3)
    : [];

  return (
    <motion.div
      className="absolute w-full"
      style={{
        zIndex: VISIBLE_CARDS - stackIndex,
        scale,
        y: translateY,
      }}
      initial={stackIndex === 0 ? { scale: 0.95, y: 8 } : false}
      animate={{ scale, y: translateY }}
      transition={{ duration: 0.3 }}
    >
      <motion.div
        className="bg-white rounded-2xl shadow-lg overflow-hidden cursor-grab active:cursor-grabbing select-none"
        style={isTop ? { x, rotate } : {}}
        drag={isTop ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        onDragEnd={isTop ? handleDragEnd : undefined}
      >
        {/* Card content */}
        <div className="relative h-[480px] sm:h-[520px] flex flex-col p-6">
          {/* Stamps */}
          {isTop && (
            <>
              <motion.div
                className="absolute top-6 right-6 z-10 border-4 border-[#4CAF50] rounded-lg px-4 py-2 -rotate-12"
                style={{ opacity: likeOpacity }}
              >
                <span className="text-[#4CAF50] text-3xl font-black">
                  LIKE ♥
                </span>
              </motion.div>
              <motion.div
                className="absolute top-6 left-6 z-10 border-4 border-[#F44336] rounded-lg px-4 py-2 rotate-12"
                style={{ opacity: nopeOpacity }}
              >
                <span className="text-[#F44336] text-3xl font-black">
                  NOPE ✗
                </span>
              </motion.div>
            </>
          )}

          {/* Faculty badge */}
          <span className="inline-block self-start bg-[#8B0000] text-white text-xs font-medium px-3 py-1 rounded-full mb-4">
            {course.faculty}
          </span>

          {/* Course name */}
          <h2 className="text-xl font-bold text-gray-900 leading-tight mb-1">
            {course.name}
          </h2>
          <p className="text-sm text-gray-500 mb-4">{course.instructor}</p>

          <div className="border-t border-gray-100 pt-4 space-y-2 text-sm text-gray-600">
            <p>📅 {course.schedule}</p>
            <p>🎓 {course.credits} 単位</p>
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {keywords.map((kw) => (
                  <span
                    key={kw}
                    className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full"
                  >
                    🏷 {kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Overview */}
          <p className="mt-4 text-sm text-gray-600 leading-relaxed flex-1 overflow-hidden">
            {course.overview
              ? course.overview.slice(0, 120) +
                (course.overview.length > 120 ? "…" : "")
              : "概要なし"}
          </p>

          {/* Detail link */}
          <Link
            href={`/courses/${course.id}`}
            className="mt-4 text-[#8B0000] text-sm hover:underline self-end"
            onClick={(e) => e.stopPropagation()}
          >
            詳細を見る →
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function DiscoverPage() {
  const { addLike, isLiked } = useLikes();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [shuffledCourses, setShuffledCourses] = useState<Course[]>([]);

  useEffect(() => {
    const shuffled = [...courses].sort(() => Math.random() - 0.5);
    setShuffledCourses(shuffled);
  }, []);

  const handleSwipe = useCallback(
    (direction: "left" | "right") => {
      if (direction === "right" && shuffledCourses[currentIndex]) {
        addLike(shuffledCourses[currentIndex].id);
      }
      setCurrentIndex((prev) => prev + 1);
    },
    [currentIndex, shuffledCourses, addLike]
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (currentIndex >= shuffledCourses.length) return;
      if (e.key === "ArrowLeft") handleSwipe("left");
      if (e.key === "ArrowRight") handleSwipe("right");
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSwipe, currentIndex, shuffledCourses.length]);

  const isFinished = currentIndex >= shuffledCourses.length;
  const visibleCourses = shuffledCourses.slice(
    currentIndex,
    currentIndex + VISIBLE_CARDS
  );

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-56px)] px-4">
      {isFinished ? (
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-700 mb-4">
            本日の講義は以上です ✓
          </p>
          <Link
            href="/mylist"
            className="inline-block bg-[#8B0000] text-white px-6 py-3 rounded-full font-medium hover:bg-[#6B0000] transition-colors"
          >
            マイリストを見る
          </Link>
        </div>
      ) : (
        <>
          {/* Card stack */}
          <div className="relative w-[90vw] max-w-[380px] h-[480px] sm:h-[520px] mb-8">
            {visibleCourses
              .map((course, i) => (
                <SwipeCard
                  key={course.id}
                  course={course}
                  isTop={i === 0}
                  stackIndex={i}
                  onSwipe={handleSwipe}
                />
              ))
              .reverse()}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-8">
            <button
              onClick={() => handleSwipe("left")}
              className="w-16 h-16 rounded-full bg-white border-2 border-[#F44336] text-[#F44336] text-2xl shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center"
            >
              ✗
            </button>
            <button
              onClick={() => handleSwipe("right")}
              className="w-16 h-16 rounded-full bg-white border-2 border-[#4CAF50] text-[#4CAF50] text-2xl shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center justify-center"
            >
              ♥
            </button>
          </div>

          {/* Keyboard hint */}
          <p className="mt-4 text-xs text-gray-400">← NOPE　LIKE →</p>

          {/* Progress */}
          <p className="mt-2 text-xs text-gray-400">
            {currentIndex + 1} / {shuffledCourses.length}
          </p>
        </>
      )}
    </div>
  );
}
