import { getAiServices, addAiService } from "@/lib/store";

export async function GET() {
  return Response.json(getAiServices());
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, url, icon, enabled, promptInPolicy, promptOutPolicy } = body;

  if (!name || !url) {
    return Response.json({ error: "name and url are required" }, { status: 400 });
  }

  const service = {
    id: `svc-${Date.now()}`,
    name,
    url,
    icon: icon ?? "🤖",
    enabled: enabled ?? true,
    promptInPolicy: promptInPolicy ?? "allow",
    promptOutPolicy: promptOutPolicy ?? "allow",
  };

  addAiService(service);
  return Response.json(service, { status: 201 });
}
