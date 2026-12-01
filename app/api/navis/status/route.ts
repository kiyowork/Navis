import { navisTerminalUrl } from "@/lib/navis-target";

export function GET() {
  return Response.json({ ready: navisTerminalUrl() !== null });
}
