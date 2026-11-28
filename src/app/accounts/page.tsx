import { supabaseServer } from "@/lib/supabaseServer";
import BackButton from "@/components/BackButton";
import AccountsList from "@/components/accounts/AccountsList";
import Link from "next/link";
import { daysPastTerms, oldestUnpaidDate } from "@/lib/overdue";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const sb = supabaseServer();

  // Fetch all customers with their ledger summary from the view
  const { data: customers } = await sb
    .from("customer_ledger_view")
    .select("*")
    .order("balance_due", { ascending: false });

  // Invoice dates are needed to know when a balance first went unpaid.
  const { data: docs } = await sb
    .from("documents")
    .select("customer_id, doc_date, total_amount")
    .in("doc_type", ["invoice", "order"])
    .not("status", "in", '("cancelled","converted")');

  const docsByCustomer = new Map<
    string,
    { doc_date: string; total_amount: number }[]
  >();
  for (const d of docs ?? []) {
    if (!d.customer_id) continue;
    const list = docsByCustomer.get(d.customer_id) ?? [];
    list.push({ doc_date: d.doc_date, total_amount: Number(d.total_amount) });
    docsByCustomer.set(d.customer_id, list);
  }

  // Invoice counts come straight from customer_ledger_view (see migration
  // 0004). Fall back to 0 if the migration hasn't been applied yet.
  const combined = (customers ?? []).map((c) => {
    const balance = Number(c.balance_due);
    const { oldest, fromOpening } = oldestUnpaidDate(
      docsByCustomer.get(c.customer_id) ?? [],
      Number(c.total_paid),
      Number(c.opening_balance)
    );
    const days = oldest ? daysPastTerms(oldest) : null;
    return {
      ...c,
      invoice_count: (c as { invoice_count?: number }).invoice_count ?? 0,
      days_overdue: days !== null && days > 0 ? days : null,
      overdue: balance > 0 && (fromOpening || (days !== null && days > 0)),
    };
  });

  return (
    <div className="mx-auto max-w-5xl">
      <BackButton href="/dashboard" label="Back to Dashboard" />
      <h1 className="font-display text-2xl font-bold text-ink">Accounts</h1>

      <div className="grid grid-cols-2 gap-3 mt-4 mb-6">
        <Link
          href="/expenses"
          className="card p-4 hover:border-brand-300 transition"
        >
          <p className="font-semibold text-sm text-ink">Expenses</p>
          <p className="text-xs text-slate-400">Shop spending &amp; bills</p>
        </Link>
        <Link
          href="/daybook"
          className="card p-4 hover:border-brand-300 transition"
        >
          <p className="font-semibold text-sm text-ink">Day book</p>
          <p className="text-xs text-slate-400">
            Today&apos;s money in &amp; out
          </p>
        </Link>
      </div>

      <AccountsList customers={combined} />
    </div>
  );
}
