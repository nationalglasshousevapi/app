-- 0014: create the document-numbering functions the app calls.
-- Both existed only in schema.sql, so a database provisioned from migrations
-- alone returned 500 from GET /api/documents/next-number (blank Document
-- Number field) and from document creation (next_document_number). Idempotent
-- and safe to re-run.

create table if not exists counters (
  doc_type text not null,
  financial_year text not null,
  last_number integer not null default 0,
  primary key (doc_type, financial_year)
);

create or replace function next_document_number(p_doc_type text, p_financial_year text)
returns integer as $$
declare
  v_number integer;
begin
  insert into counters (doc_type, financial_year, last_number)
  values (p_doc_type, p_financial_year, 1)
  on conflict (doc_type, financial_year)
  do update set last_number = counters.last_number + 1
  returning last_number into v_number;

  return v_number;
end;
$$ language plpgsql;

create or replace function peek_document_number(
  p_doc_type text,
  p_financial_year text
)
returns integer as $$
declare
  v_number integer;
begin
  select last_number into v_number
  from counters
  where doc_type = p_doc_type and financial_year = p_financial_year;

  return coalesce(v_number, 0);
end;
$$ language plpgsql stable;
