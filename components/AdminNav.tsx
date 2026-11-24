'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  ['/admin', 'Dashboard'], ['/admin/scan', 'Scan'], ['/admin/daftar', 'Daftar'],
  ['/admin/export', 'Export'], ['/admin/import', 'Import'],
];

export default function AdminNav() {
  const path = usePathname();
  return (
    <nav className="flex flex-1 gap-1 overflow-x-auto">
      {LINKS.map(([href, label]) => {
        const on = href === '/admin' ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? 'page' : undefined}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition ${
              on ? 'bg-subtle font-medium text-fg' : 'text-muted hover:text-fg'}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}