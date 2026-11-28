import Link from "next/link";

export default function StatCard({
  label,
  value,
  sub,
  href,
}: {
  label: string;
  value: string;
  sub?: string;
  href?: string;
}) {
  const cardClass = "card p-5 md:p-6";

  const content = (
    <>
      <div className="text-sm font-semibold text-slate-500">{label}</div>
      <div className="font-display text-3xl font-bold tracking-tight mt-2 text-ink">
        {value}
      </div>
      {sub ? (
        <div className="text-sm text-slate-500 mt-1 font-body">{sub}</div>
      ) : null}
      {href ? (
        <div className="text-sm font-semibold text-brand-500 mt-3">
          View details &rarr;
        </div>
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`${cardClass} block transition hover:border-brand-200 hover:shadow-md`}
      >
        {content}
      </Link>
    );
  }

  return <div className={cardClass}>{content}</div>;
}
