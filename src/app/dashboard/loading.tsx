export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <header className="h-16 border-b border-[#27272A] px-4 sm:px-6 flex items-center justify-between max-w-6xl mx-auto">
        <div className="w-32 h-7 rounded bg-[#18181B] animate-pulse" />
        <div className="w-28 h-8 rounded-lg bg-[#18181B] animate-pulse" />
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-[#27272A] bg-[#111113] animate-pulse"
            />
          ))}
        </div>
        <div className="h-10 w-72 rounded bg-[#111113] animate-pulse" />
        <div className="h-80 rounded-xl border border-[#27272A] bg-[#111113] animate-pulse" />
      </main>
    </div>
  );
}
