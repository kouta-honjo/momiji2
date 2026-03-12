export interface FacultyDef {
  name: string;
  departments: string[];
  maxYear: number;
}

export const faculties: FacultyDef[] = [
  {
    name: "総合科学部",
    departments: ["総合科学科", "国際共創学科"],
    maxYear: 4,
  },
  {
    name: "文学部",
    departments: ["人文学科"],
    maxYear: 4,
  },
  {
    name: "教育学部",
    departments: [
      "第一類（学校教育系）",
      "第二類（科学文化教育系）",
      "第三類（言語文化教育系）",
      "第四類（生涯活動教育系）",
      "第五類（人間形成基礎系）",
    ],
    maxYear: 4,
  },
  {
    name: "法学部",
    departments: ["法学科昼間コース", "法学科夜間主コース"],
    maxYear: 4,
  },
  {
    name: "経済学部",
    departments: ["経済学科昼間コース", "経済学科夜間主コース"],
    maxYear: 4,
  },
  {
    name: "理学部",
    departments: [
      "数学科",
      "物理学科",
      "化学科",
      "生物科学科",
      "地球惑星システム学科",
    ],
    maxYear: 4,
  },
  {
    name: "医学部",
    departments: [
      "医学科",
      "保健学科看護学専攻",
      "保健学科理学療法学専攻",
      "保健学科作業療法学専攻",
    ],
    maxYear: 6,
  },
  {
    name: "歯学部",
    departments: [
      "歯学科",
      "口腔健康科学科口腔保健学専攻",
      "口腔健康科学科口腔工学専攻",
    ],
    maxYear: 6,
  },
  {
    name: "薬学部",
    departments: ["薬学科", "薬科学科"],
    maxYear: 6,
  },
  {
    name: "工学部",
    departments: [
      "第一類（機械・輸送・材料系）",
      "第二類（電気電子・システム情報系）",
      "第三類（応用化学・生物工学・化学工学系）",
      "第四類（建設・環境系）",
    ],
    maxYear: 4,
  },
  {
    name: "生物生産学部",
    departments: ["生物生産学科"],
    maxYear: 4,
  },
  {
    name: "情報科学部",
    departments: [
      "計算機科学プログラム",
      "データ科学プログラム",
      "知能科学プログラム",
    ],
    maxYear: 4,
  },
];

export function getFacultyDef(name: string): FacultyDef | undefined {
  return faculties.find((f) => f.name === name);
}
