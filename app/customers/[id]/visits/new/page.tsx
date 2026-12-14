import { notFound } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";
import VisitForm from "./VisitForm";
import { createClient } from "@/src/libs/supabase/server";
import type { Customer } from "@/src/types/db";

export const dynamic = "force-dynamic";

export default async function NewVisitPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .single();

  if (!data) return notFound();

  return (
    <main>
      <PageHeader title="방문 기록" back={`/customers/${id}`} />
      <p className="px-5 text-muted">
        <span className="font-semibold text-foreground">
          {(data as Customer).name}
        </span>{" "}
        님
      </p>
      <VisitForm customerId={id} />
    </main>
  );
}
