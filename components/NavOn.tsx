"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export default function NavOn() {
  const p = usePathname();
  useEffect(() => {
    const k = p === "/" ? "inicio" : ({ momento: "momentos", hospital: "hospitales" } as Record<string, string>)[p.split("/")[1]] || p.split("/")[1];
    document.querySelectorAll<HTMLElement>("[data-nav]").forEach(e => e.classList.toggle("on", e.dataset.nav === k));
  }, [p]);
  return null;
}
