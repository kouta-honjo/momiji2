"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/UserContext";
import { faculties, getFacultyDef } from "@/data/faculties";

const steps = ["学部を選択", "学科を選択", "学年を選択"];

export default function RegisterPage() {
  const router = useRouter();
  const { isRegistered, setUserProfile } = useUser();
  const [step, setStep] = useState(0);
  const [faculty, setFaculty] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState(0);

  if (isRegistered) {
    router.replace("/");
    return null;
  }

  const facultyDef = faculty ? getFacultyDef(faculty) : undefined;

  const handleFacultySelect = (name: string) => {
    setFaculty(name);
    setDepartment("");
    const def = getFacultyDef(name);
    if (def && def.departments.length === 1) {
      setDepartment(def.departments[0]);
      setStep(2);
    } else {
      setStep(1);
    }
  };

  const handleDepartmentSelect = (dept: string) => {
    setDepartment(dept);
    setStep(2);
  };

  const handleYearSelect = (y: number) => {
    setYear(y);
    setUserProfile({ faculty, department, year: y });
    router.push("/");
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#8B0000] mb-6">
        プロフィール登録
      </h1>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <button
              onClick={() => {
                if (i < step) setStep(i);
              }}
              disabled={i > step}
              className={`w-8 h-8 rounded-full text-sm font-bold flex items-center justify-center transition-colors ${
                i <= step
                  ? "bg-[#8B0000] text-white"
                  : "bg-gray-200 text-gray-400"
              } ${i < step ? "cursor-pointer hover:bg-[#6B0000]" : ""}`}
            >
              {i + 1}
            </button>
            <span
              className={`text-xs hidden sm:inline ${
                i <= step ? "text-[#8B0000] font-medium" : "text-gray-400"
              }`}
            >
              {label}
            </span>
            {i < steps.length - 1 && (
              <div
                className={`w-8 h-0.5 ${
                  i < step ? "bg-[#8B0000]" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 0: Faculty selection */}
      {step === 0 && (
        <div>
          <p className="text-gray-600 mb-4">所属学部を選択してください</p>
          <div className="grid grid-cols-2 gap-3">
            {faculties.map((f) => (
              <button
                key={f.name}
                onClick={() => handleFacultySelect(f.name)}
                className={`p-4 rounded-xl border-2 text-left transition-all hover:shadow-md ${
                  faculty === f.name
                    ? "border-[#8B0000] bg-[#8B0000]/5"
                    : "border-gray-200 hover:border-[#8B0000]/50"
                }`}
              >
                <span className="font-medium text-gray-800">{f.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 1: Department selection */}
      {step === 1 && facultyDef && (
        <div>
          <p className="text-gray-600 mb-2">
            <span className="font-medium text-[#8B0000]">{faculty}</span> の
          </p>
          <p className="text-gray-600 mb-4">学科・プログラムを選択してください</p>
          <div className="flex flex-col gap-3">
            {facultyDef.departments.map((dept) => (
              <button
                key={dept}
                onClick={() => handleDepartmentSelect(dept)}
                className={`p-4 rounded-xl border-2 text-left transition-all hover:shadow-md ${
                  department === dept
                    ? "border-[#8B0000] bg-[#8B0000]/5"
                    : "border-gray-200 hover:border-[#8B0000]/50"
                }`}
              >
                <span className="font-medium text-gray-800">{dept}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Year selection */}
      {step === 2 && facultyDef && (
        <div>
          <p className="text-gray-600 mb-2">
            <span className="font-medium text-[#8B0000]">
              {faculty} {department}
            </span>
          </p>
          <p className="text-gray-600 mb-4">学年を選択してください</p>
          <div className="flex gap-3 flex-wrap">
            {Array.from({ length: facultyDef.maxYear }, (_, i) => i + 1).map(
              (y) => (
                <button
                  key={y}
                  onClick={() => handleYearSelect(y)}
                  className="w-16 h-16 rounded-xl border-2 border-gray-200 hover:border-[#8B0000] hover:bg-[#8B0000]/5 transition-all flex items-center justify-center"
                >
                  <span className="text-xl font-bold text-gray-800">
                    {y}
                    <span className="text-sm font-normal">年</span>
                  </span>
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Skip link */}
      <div className="mt-8 text-center">
        <button
          onClick={() => router.push("/")}
          className="text-gray-400 text-sm hover:text-gray-600 underline"
        >
          スキップして利用する
        </button>
      </div>
    </div>
  );
}
