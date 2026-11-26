import { all, one } from "./db";
export const MIN_N = 10; // mínimo de historias para enseñar porcentajes
export type Moment = { id: string; ord: number; kind: string; phase: string; icon: string; color: string; title: string; subtitle: string; intro: string };
export type MQ = { key: string; text: string; options: string[]; allow_free: number };
export const PHASE: Record<string, string> = { diag: "Diagnóstico", trat: "Tratamiento", desp: "Después", tema: "Tema" };
export const getMoments = () => all<Moment>("SELECT * FROM moments ORDER BY ord");
export const getMoment = (id: string) => one<Moment>("SELECT * FROM moments WHERE id=?", [id]);
export async function storyFields(mid: string): Promise<MQ[]> {
  const aud = mid === "familiar" ? "familiar" : "paciente";
  const rows = await all<MQ & { options: string }>("SELECT key,text,options,allow_free FROM moment_questions WHERE moment_id=? OR (moment_id IS NULL AND audience=?) ORDER BY ord", [mid, aud]);
  return rows.map(r => ({ ...r, options: JSON.parse(r.options as unknown as string) }));
}
type Story = { answers: Record<string, string>; free: Record<string, string> };
export async function approvedStories(mid: string): Promise<Story[]> {
  const rows = await all<{ answers: string; free: string }>("SELECT answers,free FROM stories WHERE moment_id=? AND status='approved'", [mid]);
  return rows.map(r => ({ answers: JSON.parse(r.answers || "{}"), free: JSON.parse(r.free || "{}") }));
}
export function dist(q: MQ, L: Story[]) {
  const c = q.options.map(o => L.filter(s => s.answers[q.key] === o).length);
  const t = c.reduce((a, b) => a + b, 0);
  return { counts: c, total: t, pct: c.map(x => (t ? Math.round((x / t) * 100) : 0)) };
}
export const publishedQuestions = (mid?: string) =>
  all<{ id: number; moment_id: string | null; text: string; created_at: string }>(
    `SELECT id,moment_id,text,created_at FROM questions WHERE status='published' ${mid ? "AND moment_id=?" : ""} ORDER BY id DESC`, mid ? [mid] : []);
export const approvedAnswers = (qids: number[]) => qids.length
  ? all<{ id: number; question_id: number; who: string; profession: string | null; text: string }>(`SELECT id,question_id,who,profession,text FROM answers WHERE status='approved' AND question_id IN (${qids.map(() => "?").join(",")}) ORDER BY id`, qids)
  : Promise.resolve([]);
export const sourcesFor = (mid: string) => all<{ id: string; kind: string; text: string; label: string; url: string | null }>("SELECT * FROM sources WHERE moment_id=? ORDER BY id", [mid]);
