export default function OrderLoading() {
  return (
    <div role="status">
      <p className="font-mono text-xs uppercase tracking-wider text-ash">Loading order…</p>
      <div aria-hidden="true" className="mt-6 space-y-5 motion-safe:animate-pulse">
        <div className="h-14 w-2/3 max-w-md bg-iron" />
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="h-72 border border-line bg-coal xl:col-span-2" />
          <div className="h-48 border border-line bg-coal" />
        </div>
      </div>
    </div>
  );
}
