export default function StorefrontLoading() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      <header className="h-16 border-b border-[#E4E4E7] bg-white px-4 sm:px-6 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#E4E4E7] animate-pulse" />
          <div className="space-y-1.5">
            <div className="w-28 h-4 rounded bg-[#E4E4E7] animate-pulse" />
            <div className="w-20 h-3 rounded bg-[#F4F4F5] animate-pulse" />
          </div>
        </div>
        <div className="w-24 h-8 rounded-full bg-[#F4F4F5] animate-pulse" />
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="w-full max-w-md h-5 rounded bg-[#E4E4E7] animate-pulse" />
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="w-20 h-9 rounded-full bg-[#E4E4E7] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#E4E4E7] bg-white overflow-hidden"
            >
              <div className="aspect-square bg-[#F4F4F5] animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="w-16 h-3 rounded bg-[#F4F4F5] animate-pulse" />
                <div className="w-full h-4 rounded bg-[#E4E4E7] animate-pulse" />
                <div className="w-20 h-4 rounded bg-[#E4E4E7] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
