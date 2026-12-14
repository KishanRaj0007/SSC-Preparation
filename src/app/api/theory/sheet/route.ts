import { NextRequest } from "next/server";
import { apiUser } from "@/lib/auth";
import { sheetData, sheetMarkdown } from "@/lib/sheet";

/** Formula sheet as a Markdown file. */
export async function GET(req: NextRequest) {
  if (!(await apiUser())) return new Response("unauthorised", { status: 401 });
  const sp = req.nextUrl.searchParams;
  const { groups } = await sheetData({ subject: sp.get("subject") ?? undefined, chapter: sp.get("chapter") ?? undefined, kinds: sp.getAll("kind"), verified: sp.get("verified") ?? undefined });
  const name = `formula-sheet${sp.get("subject") ? `-${sp.get("subject")!.toLowerCase()}` : ""}`;
  return new Response(sheetMarkdown("Formula & rule sheet", groups), { headers: { "content-type": "text/markdown; charset=utf-8", "content-disposition": `attachment; filename="${name}.md"` } });
}
