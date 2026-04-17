import { updateBudgetSetting, getBudgetSetting } from "@/lib/store";

export async function PUT(request: Request) {
  const body = await request.json();
  updateBudgetSetting(body);
  return Response.json(getBudgetSetting());
}
