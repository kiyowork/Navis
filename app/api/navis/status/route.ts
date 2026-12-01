export function GET() {
  const connected = Boolean(process.env.NAVIS_URL && process.env.NAVIS_USERNAME && process.env.NAVIS_PASSWORD);
  return Response.json({ connected });
}
