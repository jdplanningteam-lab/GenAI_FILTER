import { getActionPolicies, addActionPolicy } from "@/lib/store";

export async function GET() {
  return Response.json(getActionPolicies());
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, promptIn, promptOut, fileAction, imageAction } = body;

  if (!name) {
    return Response.json({ error: "name is required" }, { status: 400 });
  }

  const policy = {
    id: `act-${Date.now()}`,
    name,
    promptIn: promptIn ?? "allow",
    promptOut: promptOut ?? "allow",
    fileAction: fileAction ?? "allow",
    imageAction: imageAction ?? "allow",
  };

  addActionPolicy(policy);
  return Response.json(policy, { status: 201 });
}
