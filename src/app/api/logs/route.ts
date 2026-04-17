import { getPromptLogs } from "@/lib/store";

export async function GET() {
  return Response.json(getPromptLogs());
}
