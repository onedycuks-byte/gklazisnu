import { ArrowDownRight, ArrowUpRight, MapPin, TrendingUp } from "lucide-react";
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
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  return (
    <section className="mx-auto mt-2 w-full max-w-6xl px-4 sm:mt-3 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl bg-emerald-950 text-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
            <img src={logo} alt="Logo LAZISNU" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight sm:text-base">LAZISNU Gendongkulon</h1>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-100/70">
              <MapPin className="h-3 w-3" /> Gendongkulon
            </p>
          </div>
          <span className="ml-auto hidden text-[10px] font-medium tracking-wide text-emerald-100/60 sm:block">
            AMANAH • TRANSPARAN • PEDULI
          </span>
        </div>

        <div className="px-4 py-4 sm:px-5 sm:py-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-100/65">
            Saldo tercatat
          </p>
          <p className="mt-1 break-words text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {formatCurrency(saldo)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-100/60">
            Total pemasukan dikurangi pengeluaran
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            <div className="min-w-0 pr-2">
              <div className="flex items-center gap-1.5 text-emerald-200">
                <ArrowUpRight className="h-4 w-4" />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-100/65">Pemasukan</span>
              </div>
              <p className="mt-1 break-words text-sm font-semibold sm:text-base">{formatCurrency(totalPemasukan)}</p>
            </div>
            <div className="min-w-0 border-l border-white/10 pl-3">
              <div className="flex items-center gap-1.5 text-rose-200">
                <ArrowDownRight className="h-4 w-4" />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-100/65">Pengeluaran</span>
              </div>
              <p className="mt-1 break-words text-sm font-semibold sm:text-base">{formatCurrency(totalPengeluaran)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 border-t border-white/10 bg-black/10 px-4 py-2.5 text-[11px] text-emerald-100/70 sm:px-5">
          <span><strong className="font-semibold text-white">{totalTransactions}</strong> transaksi</span>
          <span className="h-3 w-px bg-white/15" />
          <span className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5" />
            <strong className="font-semibold text-white">{totalRegions}</strong> wilayah
          </span>
        </div>
      </div>
    </section>
  );
}
