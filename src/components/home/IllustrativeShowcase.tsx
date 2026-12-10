import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Info } from "lucide-react";
import { ILLUSTRATIVE_SHOWCASE_ITEMS } from "@/lib/constants";

export function IllustrativeShowcase() {
  return (
    <section className="border-y border-gold-400/30 bg-ivory-200/60 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-burgundy-700">
              Temporary Illustrative Visuals
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-burgundy-950 sm:text-4xl">
              Pure Vegetarian Culinary Aesthetic
            </h2>
            <p className="mt-2 text-sm text-ink-700">
              These AI-generated visuals represent our royal Indian vegetarian
              presentation style. Actual dish names, descriptions, and INR prices
              appear only after verification by the restaurant owner.
            </p>
          </div>
          <Link href="/menu" className="btn-royal-burgundy self-start">
            View Live Menu Status
          </Link>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-gold-400/50 bg-white/80 px-3.5 py-2 text-xs text-burgundy-800">
          <Info className="h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
          <span>
            Illustrative showcase only — no unverified dishes or prices are listed.
          </span>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ILLUSTRATIVE_SHOWCASE_ITEMS.map((item) => (
            <figure
              key={item.id}
              className="royal-card overflow-hidden transition hover:border-gold-500"
            >
              <div className="relative aspect-[4/3] w-full bg-burgundy-950">
                <Image
                  src={item.imagePath}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <span className="absolute left-3 top-3 rounded-full border border-gold-400/50 bg-burgundy-950/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold-200">
                  Illustrative Preview
                </span>
              </div>
              <figcaption className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-700">
                  {item.categoryLabel}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-burgundy-950">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-ink-700">{item.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
