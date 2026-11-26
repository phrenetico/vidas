"use client";
import { useEffect } from "react";
import { initAgent } from "./agent-core";
export default function Agent() { useEffect(() => { initAgent(); }, []); return null; }
