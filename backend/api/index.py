import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="Hirodai Syllabus API",
    description="講義コードから広島大学シラバス情報を取得する API",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- データ読み込み ---

_data_dir = Path(__file__).resolve().parent.parent / "data"

_courses_path = _data_dir / "courses_all.json"
with open(_courses_path, encoding="utf-8") as f:
    courses: Dict[str, Dict[str, str]] = json.load(f)

_sorted_codes = sorted(courses.keys())

_likes_path = _data_dir / "likes.json"
if _likes_path.exists():
    with open(_likes_path, encoding="utf-8") as f:
        likes: Dict[str, int] = json.load(f)
else:
    likes: Dict[str, int] = {}

_reviews_path = _data_dir / "reviews.json"
if _reviews_path.exists():
    with open(_reviews_path, encoding="utf-8") as f:
        reviews: Dict[str, List[dict]] = json.load(f)
else:
    reviews: Dict[str, List[dict]] = {}


def _save_likes():
    with open(_likes_path, "w", encoding="utf-8") as f:
        json.dump(likes, f, ensure_ascii=False, indent=2)


def _save_reviews():
    with open(_reviews_path, "w", encoding="utf-8") as f:
        json.dump(reviews, f, ensure_ascii=False, indent=2)


# --- データ変換ヘルパー ---


def to_course(code: str, raw: dict) -> dict:
    return {
        "id": code,
        "name": raw.get("授業科目名", ""),
        "nameEn": raw.get("英文授業科目名", ""),
        "instructor": raw.get("担当教員名", ""),
        "faculty": raw.get("開講部局", ""),
        "term": raw.get("開設期", ""),
        "schedule": raw.get("曜日・時限", ""),
        "credits": raw.get("単位数", ""),
        "category": raw.get("科目区分", ""),
        "overview": raw.get("授業の目標・概要等", ""),
        "keywords": raw.get("授業のキーワード", ""),
        "language": raw.get("使用言語", ""),
        "syllabusUrl": raw.get("シラバスURL", ""),
    }


# --- 検索ヘルパー ---

_search_fields = ["授業科目名", "英文授業科目名", "担当教員名", "授業のキーワード"]


def _match_q(course: Dict[str, str], q: str) -> bool:
    q_lower = q.lower()
    for field in _search_fields:
        val = course.get(field, "")
        if val and q_lower in val.lower():
            return True
    return False


def _review_summary(course_code: str) -> dict:
    rs = reviews.get(course_code, [])
    if not rs:
        return {"easiness": 0, "satisfaction": 0, "attendance": 0, "count": 0}
    count = len(rs)
    return {
        "easiness": round(sum(r["easiness"] for r in rs) / count, 1),
        "satisfaction": round(sum(r["satisfaction"] for r in rs) / count, 1),
        "attendance": round(sum(r["attendance"] for r in rs) / count, 1),
        "count": count,
    }


# --- Pydantic モデル ---


class ReviewCreate(BaseModel):
    easiness: int
    satisfaction: int
    attendance: int
    comment: str = ""


# --- 既存エンドポイント（変更なし） ---


@app.get("/")
async def read_root():
    return {
        "message": "Hirodai Syllabus API",
        "total_courses": len(courses),
        "example": "/api/courses/WA000101",
        "docs": "/docs",
    }


@app.get("/api/health")
async def healthcheck():
    return {"status": "ok"}


@app.get("/api/course-codes")
async def read_course_codes():
    return {"course_codes": _sorted_codes}


@app.get("/api/courses/{course_code}")
async def read_course(course_code: str):
    if course_code not in courses:
        raise HTTPException(status_code=404, detail="Course not found")
    return {
        "course_code": course_code,
        "course": courses[course_code],
    }


# --- 新規エンドポイント ---


@app.get("/api/courses")
async def search_courses(
    q: Optional[str] = None,
    faculty: Optional[str] = None,
    category: Optional[str] = None,
    term: Optional[str] = None,
    day: Optional[str] = None,
    credits: Optional[str] = None,
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=20, ge=1, le=100),
):
    results = []
    for code in _sorted_codes:
        c = courses[code]
        if q and not _match_q(c, q):
            continue
        if faculty and faculty not in c.get("開講部局", ""):
            continue
        if category and category not in c.get("科目区分", ""):
            continue
        if term and term not in c.get("開設期", ""):
            continue
        if day and day not in c.get("曜日・時限", ""):
            continue
        if credits and c.get("単位数", "") != credits:
            continue
        results.append(code)

    total = len(results)
    start = (page - 1) * limit
    page_codes = results[start : start + limit]

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "courses": [to_course(code, courses[code]) for code in page_codes],
    }


@app.get("/api/courses/{course_code}/detail")
async def read_course_detail(course_code: str):
    if course_code not in courses:
        raise HTTPException(status_code=404, detail="Course not found")
    return to_course(course_code, courses[course_code])


@app.get("/api/courses/{course_code}/reviews")
async def get_reviews(course_code: str):
    if course_code not in courses:
        raise HTTPException(status_code=404, detail="Course not found")
    rs = reviews.get(course_code, [])
    return {
        "course_code": course_code,
        "reviews": rs,
        "summary": _review_summary(course_code),
    }


@app.post("/api/courses/{course_code}/reviews")
async def post_review(course_code: str, body: ReviewCreate):
    if course_code not in courses:
        raise HTTPException(status_code=404, detail="Course not found")
    review = {
        "id": str(uuid.uuid4()),
        "courseId": course_code,
        "easiness": body.easiness,
        "satisfaction": body.satisfaction,
        "attendance": body.attendance,
        "comment": body.comment,
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    if course_code not in reviews:
        reviews[course_code] = []
    reviews[course_code].append(review)
    _save_reviews()
    return review


# --- 学部・科目区分 ---


@app.get("/api/faculties")
async def list_faculties():
    faculties = sorted({c.get("開講部局", "") for c in courses.values() if c.get("開講部局")})
    return {"faculties": faculties}


@app.get("/api/categories")
async def list_categories(faculty: Optional[str] = None):
    cats = set()
    for c in courses.values():
        if faculty and faculty not in c.get("開講部局", ""):
            continue
        cat = c.get("科目区分", "")
        if cat:
            cats.add(cat)
    return {"categories": sorted(cats)}


@app.get("/api/requirements/{faculty}")
async def get_requirements(faculty: str):
    cat_data: Dict[str, dict] = {}
    for c in courses.values():
        if faculty not in c.get("開講部局", ""):
            continue
        cat = c.get("科目区分", "")
        if not cat:
            continue
        if cat not in cat_data:
            cat_data[cat] = {"count": 0, "keywords": set()}
        cat_data[cat]["count"] += 1
        kw = c.get("授業のキーワード", "")
        if kw:
            for k in kw.replace("，", ",").replace("、", ",").split(","):
                k = k.strip()
                if k:
                    cat_data[cat]["keywords"].add(k)

    categories = []
    for name in sorted(cat_data.keys()):
        d = cat_data[name]
        sample = sorted(d["keywords"])[:5]
        categories.append({
            "name": name,
            "course_count": d["count"],
            "sample_keywords": sample,
        })

    return {"faculty": faculty, "categories": categories}


# --- ランキング ---


@app.get("/api/ranking")
async def get_ranking(
    faculty: Optional[str] = None,
    category: Optional[str] = None,
    limit: int = Query(default=20, ge=1, le=100),
):
    candidates = []
    for code in _sorted_codes:
        c = courses[code]
        if faculty and faculty not in c.get("開講部局", ""):
            continue
        if category and category not in c.get("科目区分", ""):
            continue
        like_count = likes.get(code, 0)
        rs = reviews.get(code, [])
        review_count = len(rs)
        avg_satisfaction = (
            round(sum(r["satisfaction"] for r in rs) / review_count, 1) if review_count else 0
        )
        candidates.append((code, like_count, review_count, avg_satisfaction, c.get("授業科目名", "")))

    candidates.sort(key=lambda x: (-x[1], -x[2], x[4]))
    top = candidates[:limit]

    ranking = []
    for rank, (code, like_count, review_count, avg_satisfaction, _) in enumerate(top, 1):
        ranking.append({
            "rank": rank,
            "course": to_course(code, courses[code]),
            "like_count": like_count,
            "review_count": review_count,
            "avg_satisfaction": avg_satisfaction,
        })

    return {"ranking": ranking}


# --- LIKE ---


@app.post("/api/likes/{course_code}")
async def like_course(course_code: str):
    if course_code not in courses:
        raise HTTPException(status_code=404, detail="Course not found")
    likes[course_code] = likes.get(course_code, 0) + 1
    _save_likes()
    return {"course_code": course_code, "like_count": likes[course_code]}


@app.get("/api/likes/stats")
async def likes_stats():
    return {"likes": likes}
