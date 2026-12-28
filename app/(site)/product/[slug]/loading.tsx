export default function ProductLoading() {
  return (
    <div role="status" className="min-h-[75svh] bg-[#f5f0e5] text-[#201b20]">
      <div className="container-x py-6">
        <p className="mb-6 font-mono text-xs uppercase tracking-wider">Loading artwork…</p>
        <div aria-hidden="true" className="grid gap-7 motion-safe:animate-pulse md:grid-cols-[1.25fr_1fr] md:gap-[5vw]">
          <div className="aspect-square bg-[#ded4e1]" />
          <div className="space-y-5">
            <div className="h-10 w-2/3 bg-[#dbd3c8]" />
            <div className="h-4 w-full bg-[#e8e1d6]" />
            <div className="h-4 w-3/4 bg-[#e8e1d6]" />
            <div className="h-12 w-full bg-[#dbd3c8]" />
          </div>
        </div>
      </div>
    </div>
  );
}
