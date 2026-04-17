import { getAiService, updateAiService } from "@/lib/store";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const service = getAiService(id);

  if (!service) {
    return Response.json({ error: "Service not found" }, { status: 404 });
  }

  return Response.json(service);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  updateAiService(id, body);
  return Response.json(getAiService(id));
}
