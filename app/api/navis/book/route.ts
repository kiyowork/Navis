import { parseDisplayDate, type Priority } from "@/lib/booking";
import { bookingGate } from "@/lib/booking-gate";
import { bookOnNavis } from "@/lib/navis-book";
import { navisTerminalUrl } from "@/lib/navis-target";
import { redactSecrets } from "@/lib/redact";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

type Body = {
  gate?: string;
  transaction?: string;
  container?: string;
  appointmentDate?: string;
  ranges?: { from?: string; to?: string }[];
  priority?: Priority;
  lineOperator?: string;
  truckingCompany?: string;
  truckLicense?: string;
  driverCard?: string;
  reference?: string;
  pursue?: boolean;
  username?: string;
  password?: string;
};

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ status: "error", retry: false, log: ["The booking request was not readable."] }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!username || username.length > 80 || !password || password.length > 200) {
    return Response.json(
      { status: "error", retry: false, log: ["Enter your Navis username and password."] },
      { status: 400 },
    );
  }

  const gate = clip(body.gate, 80);
  const transaction = clip(body.transaction, 80);
  const container = clip(body.container, 20);
  const appointmentDate = clip(body.appointmentDate, 10);
  const ranges = (Array.isArray(body.ranges) ? body.ranges : [])
    .slice(0, 6)
    .map((range) => ({ from: clip(range?.from, 5), to: clip(range?.to, 5) }))
    .filter((range) => range.from && range.to);
  if (!gate || !transaction || !container || !parseDisplayDate(toDisplay(appointmentDate)) || ranges.length === 0) {
    return Response.json(
      {
        status: "error",
        retry: false,
        log: ["Gate, transaction, container, appointment date, and at least one time range are required."],
      },
      { status: 400 },
    );
  }

  const url = navisTerminalUrl();
  if (!url) {
    return Response.json(
      { status: "error", retry: false, log: ["The Navis address is not configured on this server."] },
      { status: 503 },
    );
  }

  if (!bookingGate.tryAcquire(Date.now())) {
    return Response.json(
      {
        status: "busy",
        retry: true,
        log: ["Another booking is running. This window will wait and try again."],
      },
      { status: 429 },
    );
  }

  try {
    const result = await bookOnNavis(
      {
        gate,
        transaction,
        container,
        appointmentDate,
        ranges,
        priority: body.priority === "latest" ? "latest" : "earliest",
        lineOperator: clip(body.lineOperator, 80),
        truckingCompany: clip(body.truckingCompany, 80),
        truckLicense: clip(body.truckLicense, 40),
        driverCard: clip(body.driverCard, 40),
        reference: clip(body.reference, 40),
        save: true,
        pursue: body.pursue !== false,
      },
      { url, username, password },
    );
    return Response.json({
      ...result,
      log: result.log.map((line) => redactSecrets(line, [password, username.length >= 4 ? username : ""])),
    });
  } finally {
    bookingGate.release();
  }
}

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function toDisplay(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}
