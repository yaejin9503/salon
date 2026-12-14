import PageHeader from "@/src/components/PageHeader";
import AppointmentForm from "./AppointmentForm";
import { createClient } from "@/src/libs/supabase/server";
import type { Customer } from "@/src/types/db";

export const dynamic = "force-dynamic";

export default async function NewAppointmentPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("customers")
    .select("id, name, phone")
    .order("name");

  return (
    <main>
      <PageHeader title="예약 추가" back="/appointments" />
      <AppointmentForm
        customers={
          (data ?? []) as Pick<Customer, "id" | "name" | "phone">[]
        }
      />
    </main>
  );
}
