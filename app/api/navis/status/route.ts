import { deskKeyConfigured } from "@/lib/desk-key";
import { navisTerminalUrl } from "@/lib/navis-target";

export function GET() {
  return Response.json({ ready: deskKeyConfigured() && navisTerminalUrl() !== null });
}
