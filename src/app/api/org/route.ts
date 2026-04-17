import { NextRequest } from "next/server";
import { getOrgTree, getOrgNodes, addOrgNode, updateOrgNode, deleteOrgNode } from "@/lib/store";

export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get("mode");
  if (mode === "flat") return Response.json(getOrgNodes());
  return Response.json(getOrgTree());
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const node = { id: `org-${Date.now()}`, name: body.name, parentId: body.parentId || "org-root" };
  addOrgNode(node);
  return Response.json(node, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  if (!body.id) return Response.json({ error: "id required" }, { status: 400 });
  updateOrgNode(body.id, body);
  return Response.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return Response.json({ error: "id required" }, { status: 400 });
  deleteOrgNode(id);
  return Response.json({ success: true });
}
