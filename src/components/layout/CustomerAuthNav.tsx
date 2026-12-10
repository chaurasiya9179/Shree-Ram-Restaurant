"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut } from "lucide-react";
import { createSupabaseBrowserClient, isSupabasePublicConfigured } from "@/lib/supabase/client";

export function CustomerAuthNav() {
  const router = useRouter();
  const configured = isSupabasePublicConfigured();
  const [user, setUser] = useState<{ email: string | undefined; user_metadata: { full_name?: string } } | null>(null);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser({
          email: session.user.email,
          user_metadata: session.user.user_metadata,
        });
      }
      setLoading(false);
    };

    checkSession();

    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            email: session.user.email,
            user_metadata: session.user.user_metadata,
          });
        } else {
          setUser(null);
        }
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    router.push("/");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-8 w-20 rounded-full bg-burgundy-800 animate-pulse" />
      </div>
    );
  }

  if (!configured) {
    return null;
  }

  if (user) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 rounded-full border border-gold-400/30 bg-burgundy-800 px-4 py-2 text-sm font-medium text-gold-200 transition hover:bg-burgundy-700"
          aria-expanded={dropdownOpen}
          aria-label="Account menu"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy-700 text-gold-300">
            <User className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline-block max-w-[120px] truncate">
            {user.user_metadata?.full_name || user.email?.split("@")[0] || "Account"}
          </span>
        </button>

        {dropdownOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setDropdownOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-gold-400/30 bg-burgundy-950 py-2 shadow-xl z-20">
              <div className="px-4 py-2 border-b border-gold-400/20">
                <p className="text-xs font-medium text-gold-200 truncate">
                  {user.user_metadata?.full_name || "Customer"}
                </p>
                <p className="text-[11px] text-ivory-400 truncate">{user.email}</p>
              </div>
              <Link
                href="/account"
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-ivory-200 hover:bg-burgundy-800"
                onClick={() => setDropdownOpen(false)}
              >
                <User className="h-4 w-4" />
                My Account
              </Link>
              <Link
                href="/orders/track"
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-ivory-200 hover:bg-burgundy-800"
                onClick={() => setDropdownOpen(false)}
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Track Order
              </Link>
              <hr className="my-2 border-gold-400/20" />
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-rose-300 hover:bg-burgundy-800"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/auth/login"
        className="rounded-full border border-gold-400/30 px-4 py-2 text-sm font-medium text-gold-200 transition hover:bg-burgundy-800"
      >
        Sign In
      </Link>
      <Link
        href="/auth/signup"
        className="rounded-full border border-gold-400/30 bg-burgundy-800 px-4 py-2 text-sm font-medium text-gold-200 transition hover:bg-burgundy-700"
      >
        Sign Up
      </Link>
    </div>
  );
}