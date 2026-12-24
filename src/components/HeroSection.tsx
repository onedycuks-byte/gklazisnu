import { ArrowDownRight, ArrowUpRight, Coins, MapPin, TrendingUp, Heart, ShieldCheck } from "lucide-react";
import logo from "@/assets/logo.png";

interface HeroSectionProps {
  totalPemasukan: number;
  totalPengeluaran: number;
  totalTransactions: number;
  totalRegions: number;
}

export function HeroSection({ totalPemasukan, totalPengeluaran, totalTransactions, totalRegions }: HeroSectionProps) {
  const saldo = totalPemasukan - totalPengeluaran;
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount);

  return (
    <section className="mx-auto mt-1 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-5 pb-5 pt-5 text-white shadow-lg shadow-emerald-900/10 sm:px-7 sm:pt-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border-[24px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-emerald-300/10 blur-2xl" />
        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white p-1.5 shadow-sm">
            <img src={logo} alt="Logo LAZISNU" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-100/75">Lembaga Amil Zakat, Infak dan Sedekah</p>
            <h1 className="mt-0.5 text-base font-extrabold tracking-tight sm:text-lg">LAZISNU Gendongkulon</h1>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-100/70"><MapPin className="h-3 w-3" /> Gendongkulon</p>
          </div>
          <span className="ml-auto hidden items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold text-emerald-50 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5" /> Amanah & transparan
          </span>
        </div>

        <div className="relative mt-6 max-w-lg">
          <div className="flex items-center gap-2 text-emerald-100">
            <Heart className="h-4 w-4 fill-current" />
            <p className="text-[10px] font-bold uppercase tracking-[0.16em]">Bersama tebarkan kebaikan</p>
          </div>
          <h2 className="mt-2 text-[1.65rem] font-extrabold leading-[1.18] tracking-tight sm:text-3xl">
            Satu kebaikan,<br />sejuta harapan.
          </h2>
          <p className="mt-2 max-w-sm text-xs leading-relaxed text-emerald-50/80">
            Salurkan zakat, infak, dan sedekah untuk membantu sesama melalui program-program terpercaya.
          </p>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-white/[0.10] p-3 backdrop-blur-sm">
          <div className="min-w-0">
            <p className="text-[9px] font-medium text-emerald-100/75">Saldo tercatat</p>
            <p className="mt-1 break-words text-xs font-extrabold sm:text-sm">{formatCurrency(saldo)}</p>
          </div>
          <div className="min-w-0 border-x border-white/15 px-3">
            <p className="text-[9px] font-medium text-emerald-100/75">Pemasukan</p>
            <p className="mt-1 break-words text-xs font-bold sm:text-sm">{formatCurrency(totalPemasukan)}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-medium text-emerald-100/75">Pengeluaran</p>
            <p className="mt-1 break-words text-xs font-bold sm:text-sm">{formatCurrency(totalPengeluaran)}</p>
          </div>
        </div>
        <div className="relative mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-emerald-50/75">
          <span className="flex items-center gap-1"><Coins className="h-3.5 w-3.5" /> {totalTransactions} transaksi tercatat</span>
          <span className="flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5" /> {totalRegions} wilayah terjangkau</span>
        </div>
      </div>
    </section>
  );
}
