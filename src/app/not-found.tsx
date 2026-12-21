import Link from "next/link";
import { ArrowRight, Home } from "lucide-react";

export default function NotFound() {
  return (
    <section className="min-h-[65vh] bg-[#fbf7ee] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full rounded-3xl border-2 border-[#141210] bg-white p-8 sm:p-10 text-center shadow-[6px_8px_0_#141210] space-y-5">
        <span className="inline-flex items-center rounded-full border-2 border-[#141210] bg-[#ffdf23] px-4 py-1 zoff-font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#141210]">
          Error 404
        </span>
        <h1 className="zoff-font-display text-4xl sm:text-5xl text-[#4f1891] leading-none">
          This shelf is empty.
        </h1>
        <p className="text-sm sm:text-base text-[#4a4640] leading-relaxed">
          We couldn&apos;t find the page you were looking for. It may have moved
          or the link might be mistyped.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/" className="zh-btn">
            <Home size={16} />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-xl border-2 border-[#141210] bg-[#fbf7ee] text-[#141210] text-sm font-bold hover:bg-[#ffdf23] transition-colors"
          >
            <span>Browse Products</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
