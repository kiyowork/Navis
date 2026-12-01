export function POST() {
  return Response.json(
    {
      status: "error",
      retry: false,
      log: ["This desk does not sign in to Navis."],
    },
    { status: 403 },
  );
}
