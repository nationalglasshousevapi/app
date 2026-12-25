-- 0016: add the cash_sale document type.
--
-- Cash/retail sales (no GSTIN) were being recorded as "invoice" (or "order")
-- documents, which interleaved them into the GST invoice sequence and caused
-- the numbers to drift from the accountant's GST register. This adds a dedicated
-- "cash_sale" type so cash sales get their own counter (CSH-) and can never
-- consume GST invoice numbers. It also keeps cash sales in the ledger and
-- dashboard revenue figures.

begin;

-- 1) Widen the doc_type check to allow 'cash_sale'.
alter table documents drop constraint if exists documents_doc_type_check;
alter table documents add constraint documents_doc_type_check check (doc_type in (
  'invoice', 'order', 'quotation', 'performa_invoice', 'estimate', 'receipt', 'purchase', 'cash_sale'
));

-- 2) Keep cash sales in the customer ledger (invoice_count must stay last).
create or replace view customer_ledger_view as
select
  c.id as customer_id,
  c.name as customer_name,
  c.opening_balance,
  coalesce(inv.total_invoiced, 0) as total_invoiced,
  coalesce(pay.total_paid, 0) as total_paid,
  (c.opening_balance + coalesce(inv.total_invoiced, 0) - coalesce(pay.total_paid, 0)) as balance_due,
  coalesce(cnt.invoice_count, 0) as invoice_count
from customers c
left join (
  select customer_id, sum(total_amount) as total_invoiced
  from documents
  where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted')
  group by customer_id
) inv on inv.customer_id = c.id
left join (
  select customer_id, sum(amount) as total_paid
  from payments
  group by customer_id
) pay on pay.customer_id = c.id
left join (
  select customer_id, count(*) as invoice_count
  from documents
  where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted')
  group by customer_id
) cnt on cnt.customer_id = c.id;

-- 3) Keep cash sales in the dashboard aggregation.
create or replace function get_dashboard_stats()
returns jsonb as $$
declare
  this_month text := to_char(now(), 'YYYY-MM');
begin
  return jsonb_build_object(
    'totalRevenue', (select coalesce(sum(total_amount), 0) from documents where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted')),
    'thisMonthRevenue', (select coalesce(sum(total_amount), 0) from documents where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted') and to_char(doc_date, 'YYYY-MM') = this_month),
    'invoiceCount', (select count(*) from documents where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted')),
    'customerCount', (select count(*) from customers),
    'monthlySeries', COALESCE((
      select jsonb_agg(jsonb_build_object('month', month, 'total', total) order by month)
      from (
        select to_char(date_trunc('month', doc_date)::date, 'YYYY-MM') as month, sum(total_amount) as total
        from documents
        where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted')
        group by date_trunc('month', doc_date)
        order by date_trunc('month', doc_date) desc
        limit 12
      ) sub
    ), '[]'::jsonb),
    'topCustomers', COALESCE((
      select jsonb_agg(jsonb_build_object(
        'id', customer_id,
        'name', bill_to_name,
        'total', total,
        'count', count
      ) order by total desc)
      from (
        select customer_id, bill_to_name, sum(total_amount) as total, count(*) as count
        from documents
        where doc_type in ('invoice', 'order', 'cash_sale') and status not in ('cancelled', 'converted')
        group by customer_id, bill_to_name
        order by total desc
        limit 8
      ) sub
    ), '[]'::jsonb),
    'documentTypeData', COALESCE((
      select jsonb_agg(jsonb_build_object('type', doc_type, 'count', count) order by count desc)
      from (
        select doc_type, count(*) as count
        from documents
        group by doc_type
      ) sub
    ), '[]'::jsonb)
  );
end;
$$ language plpgsql stable;

commit;
