import coursesData from "@/data/courses.json";
import type { Course, Review, CreditRequirement } from "./types";

export const courses: Course[] = coursesData as Course[];

export function getCourse(id: string): Course | undefined {
  return courses.find((c) => c.id === id);
}

export function searchCourses(params: {
  q?: string;
  faculty?: string;
  term?: string;
  day?: string;
  credits?: string;
}): Course[] {
  let result = courses;

  if (params.q) {
    const q = params.q.toLowerCase();
    result = result.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q)
    );
  }

  if (params.faculty) {
    result = result.filter((c) => c.faculty.includes(params.faculty!));
  }

  if (params.term) {
    result = result.filter((c) => c.term.includes(params.term!));
  }

  if (params.day) {
    result = result.filter((c) => c.schedule.includes(params.day!));
  }

  if (params.credits) {
    result = result.filter((c) => c.credits === params.credits);
  }

  return result;
}

// Mock reviews
const mockReviews: Record<string, Review[]> = {};

export function getReviews(courseId: string): Review[] {
  if (!mockReviews[courseId]) {
    mockReviews[courseId] = [
      {
        id: `${courseId}-r1`,
        courseId,
        easiness: 4,
        satisfaction: 5,
        attendance: 3,
        comment:
          "とても面白い授業でした。先生の説明が分かりやすく、毎回楽しみにしていました。",
        createdAt: "2025-01-15",
      },
      {
        id: `${courseId}-r2`,
        courseId,
        easiness: 3,
        satisfaction: 4,
        attendance: 4,
        comment:
          "課題は多いですが、しっかり学べます。出席は毎回取られます。",
        createdAt: "2025-02-20",
      },
      {
        id: `${courseId}-r3`,
        courseId,
        easiness: 5,
        satisfaction: 3,
        attendance: 2,
        comment:
          "楽単です。テスト前に少し勉強すれば大丈夫。出席はあまり重要視されません。",
        createdAt: "2025-03-10",
      },
    ];
  }
  return mockReviews[courseId];
}

export function getFaculties(): string[] {
  const set = new Set(courses.map((c) => c.faculty));
  return Array.from(set).sort();
}

const kyouyouCategories = new Set([
  "平和科目",
  "大学教育入門",
  "教養教育科目（昼）",
  "教養教育科目（夜）",
  "領域科目",
  "外国語科目",
  "情報・データサイエンス科目",
  "健康スポーツ科目",
  "社会連携科目",
  "基盤科目",
  "展開ゼミ",
]);

export function getCoursesByFaculty(faculty: string): Course[] {
  return courses.filter(
    (c) => c.faculty.includes(faculty) || kyouyouCategories.has(c.category)
  );
}

export function getCoursesForCategory(matchCategories: string[]): Course[] {
  return courses.filter((c) => matchCategories.includes(c.category));
}

export function calculateCreditsForRequirement(
  completedIds: Set<string>,
  requirement: CreditRequirement
): number {
  let total = 0;
  for (const course of courses) {
    if (
      completedIds.has(course.id) &&
      requirement.matchCategories.includes(course.category)
    ) {
      total += parseFloat(course.credits) || 0;
    }
  }
  return total;
}
