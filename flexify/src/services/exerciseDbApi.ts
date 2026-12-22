import { ExerciseDbItem } from "@/types/models";

const BASE_URL = "https://oss.exercisedb.dev/api/v1";

const FALLBACK_BODY_PARTS = [
  "chest",
  "back",
  "shoulders",
  "upper arms",
  "lower arms",
  "upper legs",
  "lower legs",
  "waist",
  "cardio",
  "neck",
];

export const COMMON_EQUIPMENTS = [
  "barbell",
  "dumbbell",
  "cable",
  "leverage machine",
  "bodyweight",
  "kettlebell",
  "resistance band",
  "smith machine",
  "EZ bar",
];

export interface ExercisePageResult {
  items: ExerciseDbItem[];
  total: number;
  hasNextPage: boolean;
  nextCursor: string | null;
}

function normalizeExercise(raw: any): ExerciseDbItem {
  const bodyParts: string[] = Array.isArray(raw.bodyParts)
    ? raw.bodyParts
    : raw.bodyPart
    ? [raw.bodyPart]
    : [];
  const targetMuscles: string[] = Array.isArray(raw.targetMuscles)
    ? raw.targetMuscles
    : raw.target
    ? [raw.target]
    : [];
  const equipments: string[] = Array.isArray(raw.equipments)
    ? raw.equipments
    : raw.equipment
    ? [raw.equipment]
    : [];
  const secondaryMuscles: string[] = Array.isArray(raw.secondaryMuscles)
    ? raw.secondaryMuscles
    : [];
  const instructions: string[] = Array.isArray(raw.instructions)
    ? raw.instructions.map((step: string) => step.replace(/^Step:\s*\d+\s*/i, "").trim())
    : [];

  return {
    id: String(raw.exerciseId ?? raw.id ?? Math.random().toString(36).slice(2)),
    name: String(raw.name ?? "Exercise").trim(),
    gifUrl: String(raw.gifUrl ?? ""),
    bodyPart: bodyParts[0] ?? "",
    bodyParts,
    targetMuscle: targetMuscles[0] ?? "",
    secondaryMuscles,
    equipment: equipments[0] ?? "",
    instructions,
  };
}

export async function fetchBodyParts(): Promise<string[]> {
  try {
    const res = await fetch(`${BASE_URL}/bodyparts`);
    if (!res.ok) return FALLBACK_BODY_PARTS;
    const json = await res.json();
    if (Array.isArray(json?.data) && json.data.length > 0) {
      return json.data.map((item: { name: string }) => item.name);
    }
    return FALLBACK_BODY_PARTS;
  } catch {
    return FALLBACK_BODY_PARTS;
  }
}

export interface ExerciseSearchParams {
  name?: string;
  bodyPart?: string;
  equipment?: string;
  limit?: number;
  after?: string | null;
}

export async function fetchExercisesPage(
  params: ExerciseSearchParams = {}
): Promise<ExercisePageResult> {
  const query = new URLSearchParams();
  query.set("limit", String(params.limit ?? 20));
  if (params.name && params.name.trim().length > 0) {
    query.set("name", params.name.trim());
  }
  if (params.bodyPart && params.bodyPart !== "all") {
    query.set("bodyParts", params.bodyPart);
  }
  if (params.equipment && params.equipment !== "all") {
    query.set("equipments", params.equipment);
  }
  if (params.after) {
    query.set("after", params.after);
  }

  const res = await fetch(`${BASE_URL}/exercises?${query.toString()}`);
  if (!res.ok) {
    throw new Error(`Exercise API error (${res.status})`);
  }
  const json = await res.json();
  const rawList = Array.isArray(json?.data) ? json.data : [];
  return {
    items: rawList.map(normalizeExercise),
    total: Number(json?.meta?.total ?? rawList.length),
    hasNextPage: Boolean(json?.meta?.hasNextPage),
    nextCursor: json?.meta?.nextCursor ?? null,
  };
}
