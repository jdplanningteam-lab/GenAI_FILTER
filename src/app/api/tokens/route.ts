import { getTokenUsages, getBudgetSetting } from "@/lib/store";

export async function GET() {
  return Response.json({
    usages: getTokenUsages(),
    budget: getBudgetSetting(),
  });
}
