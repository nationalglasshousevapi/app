export type NavItem = {
  href: string;
  label: string;
  icon:
    | "dashboard"
    | "cash"
    | "document"
    | "cart"
    | "account"
    | "person"
    | "book"
    | "tool";
};

/** Single source of truth for section navigation (desktop sidebar + mobile). */
export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/cash-sale", label: "Quick cash sale", icon: "cash" },
  { href: "/documents", label: "All documents", icon: "document" },
  { href: "/purchases", label: "Purchases", icon: "cart" },
  { href: "/accounts", label: "Accounts", icon: "account" },
  { href: "/expenses", label: "Expenses", icon: "cash" },
  { href: "/labour", label: "Labour", icon: "person" },
  { href: "/workers", label: "Workers", icon: "person" },
  { href: "/daybook", label: "Day book", icon: "book" },
  { href: "/customers", label: "Customers", icon: "person" },
  { href: "/tools/cutting-optimizer", label: "Cut Optimizer", icon: "tool" },
];

export function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
