import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Sign In",
};

export default async function AdminLoginPage() {
  const auth = await requireAuthenticatedAdmin();
  if (auth.ok) {
    redirect("/admin");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <AdminLoginForm />
    </div>
  );
}
