import { NextRequest } from "next/server";
import { getUsers, addUser, getTotalUserCount } from "@/lib/store";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const orgId = sp.get("orgId") || undefined;
  const search = sp.get("search") || undefined;
  const searchField = sp.get("searchField") || undefined;
  const page = parseInt(sp.get("page") || "1");
  const size = parseInt(sp.get("size") || "15");

  const all = getUsers(orgId, search, searchField);
  const total = all.length;
  const totalAll = getTotalUserCount();
  const data = all.slice((page - 1) * size, page * size);

  return Response.json({ data, total, totalAll, page, size });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  if (!body.loginId || !body.name) {
    return Response.json({ error: "loginId, name required" }, { status: 400 });
  }
  const user = {
    id: `u-${Date.now()}`,
    loginId: body.loginId,
    name: body.name,
    email: body.email || "",
    orgId: body.orgId || "org-none",
    orgName: body.orgName || "그룹 미지정",
  };
  addUser(user);
  return Response.json(user, { status: 201 });
}
