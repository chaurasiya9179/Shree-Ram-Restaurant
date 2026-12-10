"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="royal-card p-8">
        <AlertTriangle className="mx-auto h-10 w-10 text-burgundy-700" />
        <h1 className="mt-4 font-serif text-3xl font-semibold text-burgundy-950">
          Something Went Wrong
        </h1>
        <p className="mt-2 text-sm text-ink-700">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn-royal-gold">
            Try Again
          </button>
          <Link href="/" className="btn-royal-outline">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
