import { notFound } from "next/navigation";
import PageHeader from "@/src/components/PageHeader";
import CustomerForm from "../../CustomerForm";
import { createClient } from "@/src/libs/supabase/server";
import type { Customer } from "@/src/types/db";

export const dynamic = "force-dynamic";

export default async function EditCustomerPage({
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
      <PageHeader title="손님 정보 수정" back={`/customers/${id}`} />
      <CustomerForm mode="edit" initial={data as Customer} />
    </main>
  );
}
