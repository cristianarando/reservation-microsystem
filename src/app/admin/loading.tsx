export default function AdminLoading() {
  return (
    <div className="min-h-dvh bg-[#EBEBEF]">
      <div className="h-11 bg-[#1F1F23]" />
      <div className="w-full max-w-2xl md:max-w-4xl lg:max-w-5xl mx-auto min-h-dvh bg-white border-x border-zinc-200 shadow-2xl p-4 sm:p-6 space-y-4 animate-pulse">
        <div className="h-16 rounded-2xl bg-zinc-100 border border-zinc-200/70" />
        <div className="h-12 rounded-full bg-zinc-200/70" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="h-16 rounded-2xl bg-zinc-100" />
          <div className="h-16 rounded-2xl bg-zinc-100" />
          <div className="h-16 rounded-2xl bg-zinc-100" />
          <div className="h-16 rounded-2xl bg-zinc-200/80" />
        </div>
        <div className="h-72 rounded-3xl bg-zinc-100 border border-zinc-200/70" />
      </div>
    </div>
  );
}
