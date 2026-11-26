import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A0E0EF]/30 text-[#005A9C]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight text-[#1B365D]">
              KhatulistiwaPay
            </span>
            <span className="text-[11px] font-semibold tracking-wider text-[#005A9C] uppercase">
              Fraud Shield
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#fitur" className="transition-colors hover:text-[#005A9C]">
            Fitur
          </a>
          <a href="#cara-kerja" className="transition-colors hover:text-[#005A9C]">
            Cara Kerja AI
          </a>
          <a href="#arsitektur" className="transition-colors hover:text-[#005A9C]">
            Arsitektur
          </a>
        </nav>

        <Link
          href="/login"
          className="rounded-full bg-[#1B365D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#005A9C]"
        >
          Login Demo
        </Link>
      </div>
    </header>
  );
}
