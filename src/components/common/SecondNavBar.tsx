"use client";

import Link from "next/link";

const rubriques = [
  { label: "À LA UNE", href: "/infos/articles" },
  { label: "POLITIQUE", href: "/infos/articles?category=Politique" },
  { label: "SOCIÉTÉ", href: "/infos/articles?category=Société" },
  { label: "ÉCONOMIE", href: "/infos/articles?category=Économie" },
  { label: "SPORT", href: "/infos/articles?category=Sport" },
  { label: "CULTURE", href: "/infos/articles?category=Culture" },
  { label: "INTERNATIONAL", href: "/infos/articles?category=International" },
];

export default function SecondNavBar() {
  return (
    <nav className="sticky top-0 z-40 w-full border-t border-white/20 bg-[#B51226] text-white shadow-md">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-center gap-7 overflow-x-auto whitespace-nowrap py-4 scrollbar-hide">
          {rubriques.map((rubrique) => (
            <Link
              key={rubrique.label}
              href={rubrique.href}
              className="text-xs font-bold tracking-wider text-white transition-colors duration-200 hover:text-white/70 sm:text-sm"
            >
              {rubrique.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}