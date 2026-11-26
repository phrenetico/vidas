import { one } from "./db";
import { storyFields, getMoment } from "./data";
export type Field = { k: string; q: string; o?: string[] };
export async function captureDef(type: string, id: string): Promise<{ topic: string; title: string; fields: Field[] } | null> {
  if (type === "story") {
    const m = await getMoment(id); if (!m) return null;
    const F = (await storyFields(id)).map(q => ({ k: q.key, q: q.text, o: q.options }));
    return { topic: m.title, title: m.title, fields: [...F, { k: "askc", q: "¿Qué te habría gustado preguntar en consulta?" }] };
  }
  if (type === "hosp") {
    const h = await one<{ name: string }>("SELECT name FROM hospitals WHERE id=?", [id]); if (!h) return null;
    return { topic: "experiencia en el hospital " + h.name, title: h.name, fields: [
      { k: "t", q: "¿Cuánto tardaron en verte tras el diagnóstico?", o: ["Menos de 2 semanas", "2 a 4 semanas", "Más de 4 semanas"] },
      { k: "tr", q: "¿Cómo fue el trato?", o: ["Muy bueno", "Correcto", "Mejorable"] },
      { k: "eg", q: "¿Tuviste enfermera gestora de casos?", o: ["Sí", "No", "No lo sé"] },
      { k: "com", q: "¿Algo más que quieras contar?" }] };
  }
  return null;
}
