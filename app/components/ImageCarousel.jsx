"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Tooltip from "./Tooltip";

const ImageCarousel = ({ images, alt }) => {
  const [index, setIndex] = useState(0);

  if (!images?.length) return null;

  const goTo = (next) => setIndex((next + images.length) % images.length);

  return (
    <div
      className="relative aspect-video bg-bg-secondary border-b border-border overflow-hidden group/carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Project screenshots"
      tabIndex={images.length > 1 ? 0 : -1}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") goTo(index - 1);
        if (event.key === "ArrowRight") goTo(index + 1);
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={images[index]}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <Image
            src={images[index]}
            alt={alt}
            fill
            sizes="(min-width: 768px) 672px, 95vw"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {images.length > 1 && (
        <>
          <Tooltip
            label="Previous image"
            className="absolute left-3 top-1/2 -translate-y-1/2 opacity-0 group-hover/carousel:opacity-100 focus-within:opacity-100 transition-opacity"
          >
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous image"
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-card/95 border border-border-strong text-text hover:text-accent hover:border-accent transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </Tooltip>
          <Tooltip
            label="Next image"
            className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover/carousel:opacity-100 focus-within:opacity-100 transition-opacity"
          >
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next image"
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-card/95 border border-border-strong text-text hover:text-accent hover:border-accent transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </Tooltip>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {images.map((src, i) => (
              <button
                type="button"
                key={src}
                onClick={() => setIndex(i)}
                aria-label={`Go to image ${i + 1} of ${images.length}`}
                aria-current={i === index}
                className={`h-1 rounded-sm transition-all ${
                  i === index
                    ? "w-6 bg-accent"
                    : "w-2 bg-card/90 border border-border-strong"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ImageCarousel;
