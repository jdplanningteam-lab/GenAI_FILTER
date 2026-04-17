import { getInspectPolicies, addInspectPolicy } from "@/lib/store";

export async function GET() {
  return Response.json(getInspectPolicies());
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, description, targets, aiNerEnabled, services } = body;

  if (!name) {
    return Response.json({ error: "name is required" }, { status: 400 });
  }

  const policy = {
    id: `pol-${Date.now()}`,
    name,
    description: description ?? "",
    targets: targets ?? [],
    aiNerEnabled: aiNerEnabled ?? false,
    services: services ?? [],
  };

  addInspectPolicy(policy);
  return Response.json(policy, { status: 201 });
}
