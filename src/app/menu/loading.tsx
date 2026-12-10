import React from "react";

export default function MenuLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-ivory-300" />
      <div className="mt-3 h-5 w-96 animate-pulse rounded-lg bg-ivory-200" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((idx) => (
          <div
            key={idx}
            className="h-80 animate-pulse rounded-2xl border border-gold-400/20 bg-white/70"
          />
        ))}
      </div>
    </div>
  );
}
