import { Ic } from "@/lib/icons";
import { MIN_N, type Moment } from "@/lib/data";
export const Crumbs = ({ items }: { items: [string, string][] }) => (
  <nav className="crumb" aria-label="Ruta">{items.map(([l, h], i) => i < items.length - 1 ? <span key={i} style={{ display: "contents" }}><a href={h}>{l}</a><Ic n="arrow" s={13} /></span> : <span key={i}>{l}</span>)}</nav>);
export const MomIcon = ({ m, s = 26 }: { m: Moment; s?: number }) => <span className="mic" style={{ ["--c" as string]: m.color }}><Ic n={m.icon} s={s} /></span>;
export const Prog = ({ n }: { n: number }) => <div className="prog"><div className="pbar"><i style={{ width: `${Math.min(100, (n / MIN_N) * 100)}%` }} /></div><span>{n} de {MIN_N} historias necesarias</span></div>;
export const Bars = ({ q, pct, counts }: { q: { text: string; options: string[] }; pct: number[]; counts: number[] }) => {
  const mx = Math.max(...counts);
  return <div className="qx"><h3>{q.text}</h3>{q.options.map((o, i) => <div key={o} className={"xbar" + (counts[i] === mx && mx > 0 ? " xmax" : "")}><span className="xl">{o}</span><span className="xt"><i style={{ width: `${pct[i]}%` }} /></span><span className="xpc">{pct[i]}%</span></div>)}</div>;
};
export const Bub = ({ text, who, prof }: { text: string; who: string; prof?: string | null }) => (
  <div className={"bubble " + (who === "pro" ? "p" : "r")}>{text}<div className="bwho">{who === "pro" ? <span className="badge bp"><Ic n="shield" s={13} />{prof || "Profesional"}</span> : <span className="badge bg"><Ic n="users" s={13} />Paciente</span>}</div></div>);
export const Agent = ({ o, cls, children }: { o: Record<string, unknown>; cls: string; children: React.ReactNode }) => <button className={cls} data-agent={JSON.stringify(o)}>{children}</button>;
export const KIND: Record<string, [string, string]> = { paciente: ["Experiencia de paciente", "bg"], indice: ["Lo que se pregunta en foros", "bw2"], estudio: ["Estudio", "bp"], oficial: ["Fuente oficial", "bok"], fragmento: ["Fragmento sin verificar", "bw2"] };
