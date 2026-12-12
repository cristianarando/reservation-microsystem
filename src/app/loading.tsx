export default function RootLoading() {
  return (
    <div className="min-h-dvh w-full py-0 md:py-8 md:px-6 flex flex-col items-center justify-start bg-[#EBEBEF]">
      <div className="w-full max-w-md md:max-w-3xl lg:max-w-4xl xl:max-w-5xl mx-auto min-h-dvh md:min-h-0 md:my-6 md:rounded-[32px] bg-white border-x md:border border-zinc-200/80 shadow-2xl p-5 md:p-8 space-y-6 animate-pulse">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-zinc-200/80 shrink-0" />
            <div className="space-y-2">
              <div className="h-4 w-48 rounded-full bg-zinc-200/80" />
              <div className="h-3 w-36 rounded-full bg-zinc-100" />
            </div>
          </div>
          <div className="h-10 w-24 rounded-full bg-zinc-200/80" />
        </div>
        <div className="h-11 max-w-md mx-auto rounded-full bg-zinc-200/70" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-28 rounded-3xl bg-zinc-200/70" />
          <div className="h-28 rounded-3xl bg-zinc-200/70" />
          <div className="h-28 rounded-3xl bg-zinc-200/70" />
          <div className="h-28 rounded-3xl bg-zinc-200/70" />
        </div>
      </div>
    </div>
  );
}
