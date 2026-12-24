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
    <section className="mx-auto mt-2 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-xl bg-emerald-900 text-white">
        <div className="flex items-center gap-2.5 px-4 pt-3 sm:px-5">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white p-1">
            <img src={logo} alt="Logo LAZISNU" className="h-full w-full object-contain" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs font-semibold tracking-tight sm:text-sm">LAZISNU Gendongkulon</h1>
            <p className="text-[10px] text-emerald-100/65">Gendongkulon</p>
          </div>
        </div>

        <div className="px-4 pb-3 pt-3 sm:px-5">
          <p className="text-[10px] font-medium text-emerald-100/70">Saldo tercatat</p>
          <p className="mt-0.5 break-words text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {formatCurrency(saldo)}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/15 pt-2.5">
            <div className="min-w-0">
              <p className="text-[10px] text-emerald-100/65">Pemasukan</p>
              <p className="mt-0.5 break-words text-xs font-semibold sm:text-sm">{formatCurrency(totalPemasukan)}</p>
            </div>
            <div className="min-w-0 border-l border-white/15 pl-3">
              <p className="text-[10px] text-emerald-100/65">Pengeluaran</p>
              <p className="mt-0.5 break-words text-xs font-semibold sm:text-sm">{formatCurrency(totalPengeluaran)}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t border-white/10 bg-black/10 px-4 py-2 text-[10px] text-emerald-100/75 sm:px-5">
          <span><strong className="font-semibold text-white">{totalTransactions}</strong> transaksi</span>
          <span className="text-white/30">·</span>
          <span><strong className="font-semibold text-white">{totalRegions}</strong> wilayah</span>
        </div>
      </div>
    </section>
  );
}
