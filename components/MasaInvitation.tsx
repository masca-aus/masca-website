import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { masa } from "@/features/masa/event";

export default function MasaInvitation() {
  return (
    <aside aria-label="Featured national assembly" className="border-y border-indigo-100 bg-[#f7f6fa]">
      <div className="container flex flex-wrap items-center gap-x-6 gap-y-3 py-6">
        <Image src="/masa/logo.svg" unoptimized width={76} height={76} alt="" className="hidden mix-blend-multiply sm:block" />
        <div className="min-w-0 flex-1 basis-64">
          <p className="text-xs font-bold uppercase tracking-widest text-[#433e98]">{masa.date} · Kuala Lumpur</p>
          <h2 className="mt-1 text-xl text-[#101330]">MASA 2027: What are you bringing home from Australia?</h2>
        </div>
        <Link href="/masa" className="inline-flex items-center gap-2 font-bold text-[#433e98] hover:underline">
          Explore MASA 2027 <ArrowUpRight size={18} aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
