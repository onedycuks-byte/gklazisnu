import { ArrowDownRight, ArrowUpRight, Coins, MapPin, TrendingUp } from "lucide-react";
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
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 text-white shadow-lg shadow-emerald-950/10">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
            <img src={logo} alt="Logo LAZISNU" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-emerald-100/65 sm:text-[10px]">
              Lembaga Amil Zakat, Infak dan Sedekah
            </p>
            <h1 className="mt-0.5 text-sm font-bold tracking-tight sm:text-base">LAZISNU Gendongkulon</h1>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-100/65">
              <MapPin className="h-3 w-3" /> Gendongkulon
            </p>
          </div>
          <span className="ml-auto hidden rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[9px] font-semibold tracking-wide text-emerald-100/75 sm:block">
            AMANAH • TRANSPARAN • PEDULI
          </span>
        </div>

        <div className="grid gap-4 px-4 py-4 sm:px-6 sm:py-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-6">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-100/65">
              Ringkasan keuangan · Saldo tercatat
            </p>
            <p className="mt-1.5 break-words text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-[2.1rem]">
              {formatCurrency(saldo)}
            </p>
            <p className="mt-1.5 max-w-md text-[11px] leading-relaxed text-emerald-50/65 sm:text-xs">
              Total saldo dari pencatatan pemasukan dan pengeluaran.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3 sm:p-3.5">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-300/15 text-emerald-200">
                <ArrowUpRight className="h-4 w-4" />
              </div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/55">Pemasukan</p>
              <p className="mt-1 break-words text-xs font-bold sm:text-sm">{formatCurrency(totalPemasukan)}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.08] p-3 sm:p-3.5">
              <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-rose-300/15 text-rose-200">
                <ArrowDownRight className="h-4 w-4" />
              </div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/55">Pengeluaran</p>
              <p className="mt-1 break-words text-xs font-bold sm:text-sm">{formatCurrency(totalPengeluaran)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-emerald-950/20 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Coins className="h-4 w-4 shrink-0 text-amber-200/90" />
            <p className="text-[10px] text-emerald-100/65 sm:text-[11px]">
              <strong className="font-bold text-white">{totalTransactions}</strong> transaksi tercatat
            </p>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <TrendingUp className="h-4 w-4 shrink-0 text-emerald-200/90" />
            <p className="text-[10px] text-emerald-100/65 sm:text-[11px]">
              <strong className="font-bold text-white">{totalRegions}</strong> wilayah terjangkau
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
