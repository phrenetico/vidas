import { cookies } from "next/headers";
import crypto from "node:crypto";
export const adminToken = () => crypto.createHash("sha256").update("vidas:" + (process.env.ADMIN_PASSWORD || "")).digest("hex");
export async function isAdmin() { if (!process.env.ADMIN_PASSWORD) return false; return (await cookies()).get("vidas_admin")?.value === adminToken(); }
