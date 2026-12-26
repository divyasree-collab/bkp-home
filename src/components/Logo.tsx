export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-serif text-[22px] leading-none tracking-wide">
      {/* the round BKP Homes Furniture badge; it overflows the pill a little so it can be read */}
      <img src="/logo-bkp.webp" alt="" aria-hidden className="-my-3 h-[48px] w-auto" />
      <span className={compact ? 'max-md:sr-only' : ''}>BKP Homes</span>
    </span>
  );
}
