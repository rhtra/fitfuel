const BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000/api";
async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}${path}`);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "API request failed");
  return data as T;
}
async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "API request failed");
  return data as T;
}
export type Coach = {
  id: string;
  name: string;
  title: string;
  bio: string;
  specialties: string[];
  experienceYears: number;
  rating: number;
  hourlyRate: number;
  imageUrl: string;
};
export type Exercise = {
  name: string;
  sets: number;
  reps: string;
  restSeconds: number;
};
export type Plan = {
  id: string;
  name: string;
  goal: string;
  level: string;
  daysPerWeek: number;
  description: string;
  schedule: { day: string; focus: string; exercises: Exercise[] }[];
};
export const api = {
  coaches: () => get<Coach[]>("/coaches"),
  recommend: (input: {
    goal: string;
    level: string;
    daysPerWeek: number;
    equipment: string;
    excludePlanIds?: string[];
  }) => post<Plan>("/workout-plans/recommend", input),
  book: (input: Record<string, string>) =>
    post<{ id: string }>("/bookings", input),
};
