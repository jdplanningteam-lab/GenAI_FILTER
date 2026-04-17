import { updateAlertSetting } from "@/lib/store";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  updateAlertSetting(id, body);
  return Response.json({ id, ...body });
}
