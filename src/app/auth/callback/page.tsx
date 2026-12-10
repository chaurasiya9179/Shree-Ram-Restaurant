import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Authenticating...",
};

export const dynamic = "force-dynamic";

export default async function AuthCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; next?: string; error?: string; error_description?: string }>;
}) {
  const { code, next, error, error_description } = await searchParams;

  if (error) {
    redirect(`/auth/login?error=${encodeURIComponent(error_description || error)}`);
  }

  const supabase = await createSupabaseServerClient();

  if (supabase && code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) {
      redirect(`/auth/login?error=${encodeURIComponent(exchangeError.message)}`);
    }
  }

  redirect(next || "/account");
}