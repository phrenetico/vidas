import Html from "@/components/Html";
import { vHome } from "@/lib/views";
export const dynamic = "force-dynamic";
export default async function Page() { return <Html h={await vHome()} />; }
