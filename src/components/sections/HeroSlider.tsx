
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";

type Slide = {
  id: string;
  image: string;
  category: string;
  title: string;
  description: string;
  button: string;
  link: string;
};

const fallbackSlides: Slide[] = [
  {
    id: "1",
    image: "/images/hero5.png",
    category: "Actualité",
    title: "L'information au cœur de Perfect TV",
    description:
      "Découvrez les dernières informations, analyses et actualités à travers une plateforme moderne et accessible.",
    button: "Découvrir les articles",
    link: "/infos/articles",
  },
  {
    id: "2",
    image: "/images/hero6.png",
    category: "Actualité",
    title: "L'information au cœur de Perfect TV",
    description:
      "Découvrez les dernières informations, analyses et actualités à travers une plateforme moderne et accessible.",
    button: "Découvrir les articles",
    link: "/infos/articles",
  },
  {
    id: "3",
    image: "/images/hero1.png",
    category: "Infos générales",
    title: "Restez informé de l'essentiel",
    description:
      "Retrouvez nos informations, annonces et publications régulièrement mises à jour.",
    button: "Voir les informations",
    link: "/infos/articles",
  },
  {
    id: "4",
    image: "/images/hero2.png",
    category: "Médias",
    title: "Découvrez nos contenus multimédias",
    description:
      "Photos, prédications et contenus exclusifs vous attendent dans notre espace médias.",
    button: "Explorer les médias",
    link: "/photos",
  },
  {
    id: "5",
    image: "/images/hero4.png",
    category: "Perfect TV",
    title: "Une plateforme pensée pour vous",
    description:
      "Une expérience simple, moderne et accessible pour rester connecté à l'information.",
    button: "À propos de Perfect TV",
    link: "/about",
  },
];

export default function HeroSlider() {
  const [slides, setSlides] = useState<Slide[]>(fallbackSlides);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchSlides() {
      try {
        const response = await fetch("/api/slides", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (
          !cancelled &&
          data.success &&
          Array.isArray(data.slides) &&
          data.slides.length > 0
        ) {
          const formattedSlides: Slide[] = data.slides.map(
            (item: {
              _id: string;
              image: string;
              category?: string;
              title: string;
              description?: string;
              button?: string;
              link?: string;
            }) => ({
              id: String(item._id),
              image: item.image,
              category: item.category || "Actualité",
              title: item.title,
              description: item.description || "",
              button: item.button || "Découvrir",
              link: item.link || "/infos/articles",
            })
          );

          setSlides(formattedSlides);
          setCurrent(0);
        }
      } catch (error) {
        console.error("Erreur de chargement du slider:", error);
      }
    }

    fetchSlides();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalSlides = slides.length;

  const nextSlide = () => {
    setCurrent((previous) => (previous + 1) % totalSlides);
  };

  const previousSlide = () => {
    setCurrent((previous) =>
      previous === 0 ? totalSlides - 1 : previous - 1
    );
  };

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;

    const timer = setInterval(() => {
      setCurrent((previous) => (previous + 1) % totalSlides);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused, totalSlides]);

  const slide = slides[current] || slides[0];

  return (
    <section
      className="relative h-[clamp(140px,13.1vw,250px)] w-full overflow-hidden bg-slate-950"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Images du slider */}
      {slides.map((item, index) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === current ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={item.image}
            alt={item.title}
            fill
            priority={index === 0}
            sizes="100vw"
            unoptimized
            className="object-cover object-center"
          />
        </div>
      ))}

      {/* Voile de lecture */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />

      {/* Contenu */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-5 sm:px-10 lg:px-16">
        <div
          key={slide.id}
          className="max-w-2xl animate-in fade-in slide-in-from-left-4 duration-700"
        >
          <span className="mb-1 inline-block text-[9px] font-bold uppercase tracking-[0.18em] text-red-300 sm:text-xs">
            {slide.category}
          </span>

          <h2 className="max-w-xl text-lg font-black leading-tight text-white sm:text-2xl md:text-3xl lg:text-4xl">
            {slide.title}
          </h2>

          <p className="mt-1 hidden max-w-xl text-xs leading-relaxed text-white/90 sm:block md:text-sm">
            {slide.description}
          </p>

          <Link
            href={slide.link}
            className="mt-2 inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-red-700 sm:mt-3 sm:px-4 sm:py-2 sm:text-xs"
          >
            {slide.button}
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Flèches */}
      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={previousSlide}
            aria-label="Slide précédente"
            className="absolute left-2 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-red-600 sm:flex"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={nextSlide}
            aria-label="Slide suivante"
            className="absolute right-2 top-1/2 z-20 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-red-600 sm:flex"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Indicateurs */}
      {totalSlides > 1 && (
        <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
          {slides.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Aller au slide ${index + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === current
                  ? "w-7 bg-red-500"
                  : "w-1.5 bg-white/60 hover:bg-white"
              }`}
            />
          ))}
        </div>
      )}

      {/* Compteur */}
      <div className="absolute bottom-2 right-4 z-20 hidden items-center gap-1 text-xs font-bold text-white sm:flex">
        <span>{String(current + 1).padStart(2, "0")}</span>
        <span className="text-white/50">/</span>
        <span className="text-white/60">
          {String(totalSlides).padStart(2, "0")}
        </span>
      </div>

      {/* Progression */}
      <div className="absolute bottom-0 left-0 z-20 h-1 w-full bg-white/20">
        <div
          key={current}
          className="h-full bg-red-600"
          style={{
            animation: isPaused ? "none" : "heroProgress 5s linear forwards",
          }}
        />
      </div>

      <style jsx>{`
        @keyframes heroProgress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
