import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type Props = {
  title: string;
  back?: string;
  right?: React.ReactNode;
};

export default function PageHeader({ title, back, right }: Props) {
  return (
    <header className="sticky top-0 z-10 bg-background/95 backdrop-blur px-5 pt-4 pb-3 flex items-center gap-3 border-b border-border">
      {back ? (
        <Link
          href={back}
          className="-ml-2 p-2 text-foreground"
          aria-label="뒤로"
        >
          <ChevronLeft size={28} />
        </Link>
      ) : null}
      <h1 className="text-2xl font-bold flex-1">{title}</h1>
      {right}
    </header>
  );
}
