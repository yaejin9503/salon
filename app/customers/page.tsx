import Link from "next/link";
import { createClient } from "@/src/libs/supabase/server";
import PageHeader from "@/src/components/PageHeader";
import CustomerList from "./CustomerList";
import { Plus } from "lucide-react";
import type { Customer } from "@/src/types/db";

export const dynamic = "force-dynamic";

export default async function CustomersPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select("*")
    .order("is_favorite", { ascending: false })
    .order("last_visit_date", { ascending: false, nullsFirst: false })
    .order("name", { ascending: true });

  const customers = (data ?? []) as Customer[];

  return (
    <main>
      <PageHeader
        title="손님"
        right={
          <Link
            href="/customers/new"
            className="flex items-center gap-1 text-primary font-semibold"
          >
            <Plus size={22} /> 등록
          </Link>
        }
      />
      <CustomerList initialCustomers={customers} />
    </main>
  );
}
