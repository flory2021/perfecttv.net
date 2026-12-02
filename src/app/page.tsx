
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  CalendarDays,
  User,
  ArrowRight,
  Newspaper,
} from "lucide-react";

import connectDB from "@/lib/mongodb";
import Article from "@/models/Article";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  category?: string;
  page?: string;
};

const ARTICLES_PER_PAGE = 6;

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connectDB();

  const allArticles = await Article.find({ status: "published" })
    .sort({ date: -1 })
    .lean();

  const articles = allArticles.map((article) => ({
    id: article._id.toString(),
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    image: article.image || "/images/hero.jpg",
    category: article.category,
    author: article.author,
    date: article.date,
  }));

  const query = searchParams.q?.trim().toLowerCase() || "";
  const category = searchParams.category || "Toutes";
  const currentPage = Math.max(Number(searchParams.page) || 1, 1);

  const categories = [
    "Toutes",
    ...Array.from(new Set(articles.map((article) => article.category))),
  ];

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      !query ||
      article.title.toLowerCase().includes(query) ||
      article.excerpt.toLowerCase().includes(query) ||
      article.author.toLowerCase().includes(query);

    const matchesCategory =
      category === "Toutes" || article.category === category;

    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.max(
    Math.ceil(filteredArticles.length / ARTICLES_PER_PAGE),
    1
  );

  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * ARTICLES_PER_PAGE;

  const paginatedArticles = filteredArticles.slice(
    start,
    start + ARTICLES_PER_PAGE
  );

  // Présentation éditoriale uniquement sur la première page
  const showFeaturedLayout =
    safePage === 1 && !query && category === "Toutes";

  const featuredArticle = showFeaturedLayout
    ? paginatedArticles[0]
    : null;

  const sideArticles = showFeaturedLayout
    ? paginatedArticles.slice(1, 3)
    : [];

  const remainingArticles = showFeaturedLayout
    ? paginatedArticles.slice(3)
    : paginatedArticles;

  function makeUrl(page: number) {
    const search = new URLSearchParams();

    if (query) search.set("q", query);
    if (category !== "Toutes") search.set("category", category);

    search.set("page", String(page));

    return `/?${search.toString()}`;
  }

  function formatDate(date: Date | string) {
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

        {/* BARRE DE RECHERCHE */}
        <div className="mb-10 border-b border-slate-200 pb-6">
          <form
            action="/"
            method="GET"
            className="flex flex-col gap-3 md:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                name="q"
                defaultValue={searchParams.q || ""}
                placeholder="Rechercher une actualité..."
                className="w-full rounded-lg border border-slate-200 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <select
              name="category"
              defaultValue={category}
              className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-lg bg-[#B51226] px-7 py-3 text-sm font-bold text-white transition hover:bg-red-800"
            >
              Rechercher
            </button>
          </form>
        </div>

        {/* TITRE DE SECTION */}
        <div className="mb-6 flex items-center justify-between border-b-2 border-[#B51226] pb-3">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1 rounded-full bg-[#B51226]" />
            <h1 className="text-xl font-black uppercase tracking-wide text-slate-900 sm:text-2xl">
              {query || category !== "Toutes"
                ? "Résultats de recherche"
                : "À la une"}
            </h1>
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {filteredArticles.length} actualité(s)
          </span>
        </div>

        {query && (
          <p className="mb-6 text-sm text-slate-600">
            Résultats pour : <strong>{query}</strong>
          </p>
        )}

        {/* AUCUN ARTICLE */}
        {paginatedArticles.length === 0 ? (
          <div className="py-20 text-center">
            <Newspaper className="mx-auto h-12 w-12 text-slate-300" />
            <h2 className="mt-4 text-xl font-bold text-slate-800">
              Aucun article publié
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Les nouvelles publications apparaîtront ici.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-[#B51226] px-6 py-3 font-bold text-white"
            >
              Voir toutes les actualités
            </Link>
          </div>
        ) : (
          <>
            {/* GRAND ARTICLE ET COLONNE LATÉRALE */}
            {featuredArticle && (
              <div className="mb-12 grid gap-7 lg:grid-cols-3">

                {/* ARTICLE PRINCIPAL */}
                <article className="group lg:col-span-2">
                  <Link href={`/infos/articles/${featuredArticle.slug}`}>
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
                      <Image
                        src={featuredArticle.image}
                        alt={featuredArticle.title}
                        fill
                        priority
                        unoptimized
                        sizes="(max-width: 1024px) 100vw, 66vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />

                      <span className="absolute left-4 top-4 bg-[#B51226] px-4 py-2 text-xs font-bold uppercase text-white">
                        {featuredArticle.category}
                      </span>
                    </div>
                  </Link>

                  <div className="pt-5">
                    <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {formatDate(featuredArticle.date)}
                      </span>

                      <span className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {featuredArticle.author}
                      </span>
                    </div>

                    <Link href={`/infos/articles/${featuredArticle.slug}`}>
                      <h2 className="text-2xl font-black leading-tight text-slate-950 transition group-hover:text-[#B51226] sm:text-3xl lg:text-4xl">
                        {featuredArticle.title}
                      </h2>
                    </Link>

                    <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-600 sm:text-base">
                      {featuredArticle.excerpt}
                    </p>

                    <Link
                      href={`/infos/articles/${featuredArticle.slug}`}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#B51226] hover:gap-3"
                    >
                      Lire l&apos;article
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>

                {/* ACTUALITÉS SECONDAIRES */}
                <aside className="flex flex-col divide-y divide-slate-200 border-t border-slate-200 lg:border-t-0">
                  <h2 className="py-3 text-sm font-black uppercase tracking-wider text-slate-900">
                    Dernières actualités
                  </h2>

                  {sideArticles.map((article) => (
                    <article
                      key={article.id}
                      className="group flex gap-4 py-4"
                    >
                      <Link
                        href={`/infos/articles/${article.slug}`}
                        className="relative h-24 w-28 flex-shrink-0 overflow-hidden bg-slate-100 sm:h-28 sm:w-36"
                      >
                        <Image
                          src={article.image}
                          alt={article.title}
                          fill
                          unoptimized
                          sizes="144px"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </Link>

                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#B51226]">
                          {article.category}
                        </span>

                        <Link href={`/infos/articles/${article.slug}`}>
                          <h3 className="mt-1 line-clamp-3 text-sm font-extrabold leading-snug text-slate-900 group-hover:text-[#B51226]">
                            {article.title}
                          </h3>
                        </Link>

                        <p className="mt-2 text-[10px] text-slate-500">
                          {formatDate(article.date)}
                        </p>
                      </div>
                    </article>
                  ))}
                </aside>
              </div>
            )}

            {/* AUTRES ARTICLES */}
            {remainingArticles.length > 0 && (
              <section className="mt-10">
                <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="border-l-4 border-[#B51226] pl-3 text-lg font-black uppercase text-slate-900">
                    {featuredArticle
                      ? "À lire également"
                      : "Actualités"}
                  </h2>
                </div>

                <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {remainingArticles.map((article) => (
                    <article key={article.id} className="group">
                      <Link href={`/infos/articles/${article.slug}`}>
                        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                          <Image
                            src={article.image}
                            alt={article.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition duration-700 group-hover:scale-105"
                          />

                          <span className="absolute left-3 top-3 bg-[#B51226] px-3 py-1.5 text-[10px] font-bold uppercase text-white">
                            {article.category}
                          </span>
                        </div>
                      </Link>

                      <div className="pt-4">
                        <div className="mb-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {formatDate(article.date)}
                          </span>

                          <span className="flex items-center gap-1">
                            <User className="h-3.5 w-3.5" />
                            {article.author}
                          </span>
                        </div>

                        <Link href={`/infos/articles/${article.slug}`}>
                          <h3 className="line-clamp-3 text-lg font-extrabold leading-snug text-slate-900 transition group-hover:text-[#B51226]">
                            {article.title}
                          </h3>
                        </Link>

                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                          {article.excerpt}
                        </p>

                        <Link
                          href={`/infos/articles/${article.slug}`}
                          className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase text-[#B51226]"
                        >
                          Lire la suite
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="mt-14 flex flex-wrap items-center justify-center gap-2 border-t border-slate-200 pt-8">
            {safePage > 1 && (
              <Link
                href={makeUrl(safePage - 1)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Précédent
              </Link>
            )}

            {Array.from({ length: totalPages }, (_, index) => {
              const page = index + 1;

              return (
                <Link
                  key={page}
                  href={makeUrl(page)}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold ${
                    page === safePage
                      ? "bg-[#B51226] text-white"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {page}
                </Link>
              );
            })}

            {safePage < totalPages && (
              <Link
                href={makeUrl(safePage + 1)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Suivant
              </Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
