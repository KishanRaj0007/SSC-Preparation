import { TheoryForm } from "@/components/theory-form";
import { Card, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";

export const metadata = { title: "New theory item" };

export default async function NewTheory() {
  await requireUser();
  return (
    <div className="space-y-5">
      <PageHeader kicker="Theory Studio" title="Add a theory item" subtitle="Your own items are marked origin “user”." />
      <Card><TheoryForm /></Card>
    </div>
  );
}
