import PageHeader from "@/src/components/PageHeader";
import CustomerForm from "../CustomerForm";

export default function NewCustomerPage() {
  return (
    <main>
      <PageHeader title="새 손님 등록" back="/customers" />
      <CustomerForm mode="create" />
    </main>
  );
}
