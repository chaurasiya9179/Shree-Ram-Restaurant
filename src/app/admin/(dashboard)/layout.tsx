import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireAuthenticatedAdmin();

  if (!auth.ok) {
    if (auth.status === 503) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
          <div className="royal-card p-8">
            <h1 className="font-serif text-3xl font-semibold text-burgundy-950">
              Supabase Setup Required
            </h1>
            <p className="mt-3 text-sm text-ink-700">
              To activate the authenticated Owner Dashboard, configure{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
              and <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> in{" "}
              <code className="font-mono">.env.local</code>, apply{" "}
              <code className="font-mono">
                supabase/migrations/001_initial_schema.sql
              </code>
              , and add your owner user ID to{" "}
              <code className="font-mono">public.admin_users</code>.
            </p>
            <Link href="/" className="btn-royal-outline mt-6">
              Return Home
            </Link>
          </div>
        </div>
      );
    }

    redirect("/admin/login");
  }

  return (
    <AdminShell adminEmail={auth.adminRecord.email || auth.user.email || "Owner"}>
      {children}
    </AdminShell>
  );
}
