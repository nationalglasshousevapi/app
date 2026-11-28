"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PersonIcon, DashboardIcon, DocumentIcon, CartIcon } from "./icons";
import { NAV, isNavActive } from "@/lib/nav";

const PRIMARY = ["/dashboard", "/documents", "/purchases"];
const TABS = NAV.filter((n) => PRIMARY.includes(n.href));
const MORE = NAV.filter((n) => !PRIMARY.includes(n.href));

export default function MobileBottomNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  useEffect(() => {
    setShowMore(false);
  }, [pathname]);

  const renderTab = (tab: (typeof NAV)[number]) => {
    const active = isNavActive(pathname, tab.href);
    return (
      <Link
        key={tab.href}
        href={tab.href}
        className={`flex flex-col items-center justify-center gap-0.5 min-w-0 h-full py-2 rounded-xl transition-colors ${
          active ? "text-brand-600" : "text-slate-400 hover:text-slate-600"
        }`}
      >
        <span className="w-5 h-5 flex items-center justify-center" aria-hidden>
          {tab.icon === "person" ? (
            <PersonIcon className="w-5 h-5" />
          ) : tab.icon === "dashboard" ? (
            <DashboardIcon className="w-5 h-5" />
          ) : tab.icon === "cart" ? (
            <CartIcon className="w-5 h-5" />
          ) : (
            <DocumentIcon className="w-5 h-5" />
          )}
        </span>
        <span
          className={`text-[10px] font-semibold leading-tight truncate max-w-full ${active ? "text-brand-600" : "text-slate-400"}`}
        >
          {tab.label === "All documents" ? "Documents" : tab.label}
        </span>
      </Link>
    );
  };

  const moreActive = MORE.some((n) => isNavActive(pathname, n.href));

  return (
    <>
      {showMore && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setShowMore(false)}
            className="absolute inset-0 bg-ink/40"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="More sections"
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl px-4 pt-4 pb-24 shadow-2xl anim-drop-in"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
            <p className="label">More sections</p>
            <div className="grid grid-cols-2 gap-2">
              {MORE.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`btn-secondary justify-start ${
                    isNavActive(pathname, item.href)
                      ? "!bg-brand-50 !border-brand-200 !text-brand-700"
                      : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-brand-600/10 bg-white md:hidden safe-area-bottom">
        <div className="grid grid-cols-[1fr_1fr_auto_1fr_1fr] items-center h-16">
          {TABS.slice(0, 2).map(renderTab)}

          <div className="flex items-center justify-center px-1">
            <Link
              href="/documents/new"
              className={`flex items-center justify-center w-14 h-14 -mt-6 rounded-full shadow-lg transition-transform active:scale-95 ${
                pathname === "/documents/new"
                  ? "bg-brass-600 ring-4 ring-brass-100"
                  : "bg-brass-500 hover:bg-brass-600"
              } text-white`}
              aria-label="Create new document"
            >
              <span className="text-2xl leading-none font-light">+</span>
            </Link>
          </div>

          {TABS.slice(2).map(renderTab)}

          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            aria-expanded={showMore}
            className={`flex flex-col items-center justify-center gap-0.5 min-w-0 h-full py-2 rounded-xl transition-colors ${
              moreActive || showMore
                ? "text-brand-600"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <span
              className="w-5 h-5 flex items-center justify-center"
              aria-hidden
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="w-5 h-5"
              >
                <circle
                  cx="5"
                  cy="12"
                  r="1.5"
                  fill="currentColor"
                  stroke="none"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="1.5"
                  fill="currentColor"
                  stroke="none"
                />
                <circle
                  cx="19"
                  cy="12"
                  r="1.5"
                  fill="currentColor"
                  stroke="none"
                />
              </svg>
            </span>
            <span className="text-[10px] font-semibold leading-tight text-slate-400">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
