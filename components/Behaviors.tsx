"use client";
/* Comportamientos de la web: abrir el agente, cajas de pregunta, copiar listas y «Tus dudas». */
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { initAgent, openAgent } from "./agent-core";
export default function Behaviors() {
  const path = usePathname(); const sp = useSearchParams();
  useEffect(() => {
    initAgent();
    const onSubmit = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement; if (!f.matches("[data-ask]")) return;
      e.preventDefault(); const i = f.elements.namedItem("q") as HTMLInputElement; const q = i.value.trim(); i.value = "";
      openAgent(q ? { q, mid: f.dataset.m } : { mid: f.dataset.m });
    };
    const onKey = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (t.matches("form[data-ask] textarea") && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); (t as HTMLTextAreaElement).form?.requestSubmit(); } };
    const onClick = (e: MouseEvent) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("[data-copy]"); if (!b) return;
      const ol = document.getElementById(b.dataset.copy || ""); if (!ol) return;
      const txt = [...ol.querySelectorAll("li")].map((li, i) => `${i + 1}. ${li.textContent}`).join("\n");
      const s = b.querySelector("span");
      try { navigator.clipboard.writeText(txt).then(() => { if (s) s.textContent = "Lista copiada"; }, () => { if (s) s.textContent = "No se pudo copiar"; }); } catch { if (s) s.textContent = "No se pudo copiar"; }
    };
    document.addEventListener("submit", onSubmit); document.addEventListener("keydown", onKey); document.addEventListener("click", onClick);
    return () => { document.removeEventListener("submit", onSubmit); document.removeEventListener("keydown", onKey); document.removeEventListener("click", onClick); };
  }, []);
  useEffect(() => {
    initAgent();
    const o = document.querySelector<HTMLElement>("[data-open-agent]");
    if (o) { try { openAgent(JSON.parse(o.dataset.openAgent || "{}")); } catch { /* */ } }
    const box = document.querySelector<HTMLElement>("[data-mine]");
    if (box) {
      let ids: number[] = []; try { ids = JSON.parse(localStorage.getItem("vidas-mine") || "[]"); } catch { /* */ }
      if (ids.length) fetch("/api/my", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) }).then(r => r.json()).then((L: { text: string; label: string }[]) => {
        const list = box.querySelector("[data-mine-list]"); if (!list || !L.length) return;
        list.innerHTML = ""; L.forEach(x => { const d = document.createElement("div"); d.className = "myq"; const a = document.createElement("span"); a.textContent = x.text; const b = document.createElement("span"); b.className = "badge bw2"; b.textContent = x.label; d.append(a, b); list.append(d); });
        box.hidden = false;
      }).catch(() => { /* */ });
    }
  }, [path, sp]);
  return null;
}
