import React from "react";
import Link from "next/link";
import { Crown } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="royal-card p-8">
        <Crown className="mx-auto h-10 w-10 text-gold-600" />
        <h1 className="mt-4 font-serif text-4xl font-semibold text-burgundy-950">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-ink-700">
          The page or dish you requested could not be found.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-royal-gold">
            Back to Home
          </Link>
          <Link href="/menu" className="btn-royal-outline">
            Browse Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
