"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@/lib/UserContext";
import { useCompleted } from "@/lib/CompletedContext";
import {
  courses,
  getCoursesForCategory,
  calculateCreditsForRequirement,
} from "@/lib/courses";
import type {
  GraduationRequirements,
  RequirementGroup,
  CreditRequirement,
  Course,
} from "@/lib/types";
import requirementsData from "@/data/graduation-requirements.json";

const allRequirements = requirementsData as GraduationRequirements[];

function getRequirements(
  faculty: string,
  department: string
): GraduationRequirements | null {
  // Try exact match first
  const exact = allRequirements.find(
    (r) => r.faculty === faculty && r.department === department
  );
  if (exact) return exact;
  // Fallback to wildcard
  const wildcard = allRequirements.find(
    (r) => r.faculty === faculty && r.department === "*"
  );
  return wildcard || null;
}

function ProgressBar({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const pct = total > 0 ? Math.min((current / total) * 100, 100) : 0;
  return (
    <div className="w-full bg-gray-200 rounded-full h-3">
      <div
        className={`h-3 rounded-full transition-all duration-500 ${
          pct >= 100 ? "bg-green-500" : "bg-[#8B0000]"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function RequirementSection({
  requirement,
  completedIds,
  toggleCompleted,
}: {
  requirement: CreditRequirement;
  completedIds: Set<string>;
  toggleCompleted: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const earned = calculateCreditsForRequirement(completedIds, requirement);
  const matchedCourses = getCoursesForCategory(requirement.matchCategories);
  const done = earned >= requirement.requiredCredits;
  const remaining = Math.max(0, requirement.requiredCredits - earned);

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">{open ? "▼" : "▶"}</span>
          <span className="font-medium text-gray-800">
            {requirement.label}
          </span>
          <span
            className={`text-sm ${
              done ? "text-green-600" : "text-gray-500"
            }`}
          >
            ({earned}/{requirement.requiredCredits})
          </span>
        </div>
        <div className="flex items-center gap-2">
          {done ? (
            <span className="text-green-500 text-sm font-medium">
              達成
            </span>
          ) : (
            <span className="text-orange-500 text-xs">
              残り{remaining}単位
            </span>
          )}
        </div>
      </button>

      {open && (
        <div className="px-4 pb-3">
          {matchedCourses.length === 0 ? (
            <p className="text-sm text-gray-400 py-2">
              該当する科目がありません
            </p>
          ) : (
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {matchedCourses.map((course) => (
                <CourseCheckItem
                  key={course.id}
                  course={course}
                  checked={completedIds.has(course.id)}
                  onToggle={() => toggleCompleted(course.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CourseCheckItem({
  course,
  checked,
  onToggle,
}: {
  course: Course;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex items-center gap-3 py-1.5 px-2 rounded hover:bg-gray-50 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="w-4 h-4 accent-[#8B0000] flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <Link
          href={`/courses/${course.id}`}
          className="text-sm text-gray-800 hover:text-[#8B0000] hover:underline truncate block"
          onClick={(e) => e.stopPropagation()}
        >
          {course.name}
        </Link>
      </div>
      <span className="text-xs text-gray-400 flex-shrink-0">
        {course.credits}単位
      </span>
    </label>
  );
}

function GroupCard({
  group,
  completedIds,
  toggleCompleted,
}: {
  group: RequirementGroup;
  completedIds: Set<string>;
  toggleCompleted: (id: string) => void;
}) {
  let totalEarned = 0;
  for (const req of group.requirements) {
    totalEarned += calculateCreditsForRequirement(completedIds, req);
  }

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      <div className="px-4 py-4 bg-gray-50 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-gray-800">{group.groupLabel}</h3>
          <span className="text-sm text-gray-600">
            {totalEarned} / {group.totalRequired} 単位
          </span>
        </div>
        <ProgressBar current={totalEarned} total={group.totalRequired} />
      </div>
      <div>
        {group.requirements.map((req) => (
          <RequirementSection
            key={req.label}
            requirement={req}
            completedIds={completedIds}
            toggleCompleted={toggleCompleted}
          />
        ))}
      </div>
    </div>
  );
}

export default function ManagePage() {
  const { userProfile, isRegistered } = useUser();
  const { completedIds, toggleCompleted } = useCompleted();

  if (!isRegistered || !userProfile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8">
          <p className="text-4xl mb-4">📝</p>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            プロフィール未登録
          </h2>
          <p className="text-gray-500 mb-6">
            履修管理を利用するには、まずプロフィールを登録してください。
          </p>
          <Link
            href="/register"
            className="inline-block bg-[#8B0000] text-white px-6 py-3 rounded-full font-medium hover:bg-[#6B0000] transition-colors"
          >
            登録する
          </Link>
        </div>
      </div>
    );
  }

  const reqs = getRequirements(userProfile.faculty, userProfile.department);

  if (!reqs) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-8">
          <p className="text-4xl mb-4">🔧</p>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            準備中
          </h2>
          <p className="text-gray-500">
            {userProfile.faculty}の卒業要件データは現在準備中です。
          </p>
        </div>
      </div>
    );
  }

  // Calculate total earned credits
  let totalEarned = 0;
  for (const group of reqs.groups) {
    for (const req of group.requirements) {
      totalEarned += calculateCreditsForRequirement(completedIds, req);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-20">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#8B0000] mb-1">履修管理</h1>
        <p className="text-sm text-gray-500">
          {userProfile.faculty} {userProfile.department} {userProfile.year}年
        </p>
      </div>

      {/* Overall progress */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="font-bold text-gray-800">全体進捗</span>
          <span className="text-lg font-bold text-[#8B0000]">
            {totalEarned} / {reqs.totalCredits} 単位
          </span>
        </div>
        <ProgressBar current={totalEarned} total={reqs.totalCredits} />
        <p className="text-xs text-gray-400 mt-2 text-right">
          {reqs.totalCredits > 0
            ? `${((totalEarned / reqs.totalCredits) * 100).toFixed(1)}%`
            : "0%"}
        </p>
      </div>

      {/* Requirement groups */}
      <div className="space-y-4">
        {reqs.groups.map((group) => (
          <GroupCard
            key={group.groupLabel}
            group={group}
            completedIds={completedIds}
            toggleCompleted={toggleCompleted}
          />
        ))}
      </div>
    </div>
  );
}
