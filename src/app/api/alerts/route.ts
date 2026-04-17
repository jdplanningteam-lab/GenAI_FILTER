import { getAlertSettings, addAlertSetting } from "@/lib/store";

export async function GET() {
  return Response.json(getAlertSettings());
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, enabled, threshold, email, interval } = body;

  if (!name) {
    return Response.json({ error: "name is required" }, { status: 400 });
  }

  const alert = {
    id: `alert-${Date.now()}`,
    name,
    enabled: enabled ?? true,
    threshold: threshold ?? 0,
    email: email ?? "",
    interval: interval ?? "daily",
  };

  addAlertSetting(alert);
  return Response.json(alert, { status: 201 });
}
