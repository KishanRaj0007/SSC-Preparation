import { TheoryForm } from "@/components/theory-form";
import { Card, HowTo, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "New theory item" };

export default async function NewTheory() {
  await requireUser();
  const chapters = await db.chapter.findMany({ orderBy: [{ subject: { order: "asc" } }, { order: "asc" }], select: { id: true, name: true, subject: { select: { code: true } } } });
  return (
    <div className="space-y-5">
      <PageHeader kicker="Theory Studio" title="Add a theory item" subtitle="Your own items are marked origin “user”." />
      <HowTo items={["Pick a subject (Computer included) and, if it belongs to one, a chapter, so it shows in that chapter's formula sheet.", "Kind CUSTOM lets you use your own label, e.g. Mnemonic or Table.", "Attach a photo of handwritten notes or a book page: choose a file or paste a screenshot with Ctrl+V. Photos are stored privately for your account."]} />
      <Card><TheoryForm chapters={chapters.map((c) => ({ id: c.id, name: c.name, subject: c.subject.code }))} /></Card>
    </div>
  );
}
