import { getDashboardStats } from "@/lib/store";

export async function GET() {
  return Response.json(getDashboardStats());
}
