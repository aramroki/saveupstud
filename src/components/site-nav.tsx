import Link from "next/link";

type NavItem = { href: string; label: string };

export function SiteNav({ items, label }: { items: NavItem[]; label: string }) {
  return (
    <nav aria-label={label} className="site-nav-wrap">
      <ul className="site-nav">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
