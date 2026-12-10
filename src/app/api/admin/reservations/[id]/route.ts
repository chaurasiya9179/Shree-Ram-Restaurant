import { NextResponse } from "next/server";
import { requireAuthenticatedAdmin } from "@/lib/supabase/admin";
import { reservationUpdateSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuthenticatedAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = reservationUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reservation update." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("reservations")
    .update({
      status: parsed.data.status,
      assigned_table: parsed.data.assignedTable ?? null,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ reservation: data });
}
