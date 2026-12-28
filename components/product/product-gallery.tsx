"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { ArtImage } from "../art-image";
import styles from "./product-gallery.module.css";

type Picture = { url: string; alt?: string | null };

export function ProductGallery({
  images,
  name,
  aspectClass = "aspect-square",
  cutout
}: {
  images: Picture[];
  name: string;
  aspectClass?: string;
  cutout?: string;
}) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const count = images.length;
  const current = images[active] ?? images[0];
  const number = active + 1;

  useEffect(() => {
    const viewer = dialog.current;
    if (!open || !viewer) return;
    viewer.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      viewer.close();
      document.body.style.overflow = overflow;
      trigger.current?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!current) return null;

  function move(direction: number) {
    setActive((index) => (index + direction + count) % count);
  }

  function previewSrc(pic: Picture, index: number) {
    return index === 0 && cutout ? cutout : pic.url;
  }

  return (
    <div className={styles.gallery}>
      <button
        ref={trigger}
        type="button"
        aria-label={`Open fullscreen preview of ${name}`}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`${styles.main} ${aspectClass}`}
        data-cutout={active === 0 && cutout ? "" : undefined}
      >
        <ArtImage
          src={previewSrc(current, active)}
          alt={current.alt || name}
          fill
          priority={active === 0}
          sizes="(max-width: 1023px) 88vw, (max-width: 1679px) 50vw, 780px"
          className={styles.art}
        />
        <span className={styles.expand}><Expand size={17} aria-hidden="true" /><span>Enlarge</span></span>
      </button>

      {count > 1 && (
        <div className={styles.thumbnails} role="group" aria-label={`${name} images`}>
          {images.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1} of ${name}`}
              aria-pressed={active === i}
              className={styles.thumbnail}
            >
              <ArtImage src={previewSrc(img, i)} alt="" fill sizes="80px" className={styles.art} />
            </button>
          ))}
        </div>
      )}

      {open && (
        <dialog
          ref={dialog}
          className={styles.viewer}
          aria-label={`${name} fullscreen image viewer`}
          onCancel={(event) => { event.preventDefault(); setOpen(false); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" && count > 1) { event.preventDefault(); move(1); }
            if (event.key === "ArrowLeft" && count > 1) { event.preventDefault(); move(-1); }
          }}
        >
          <div className={styles.viewerHeader}>
            <p>{name} <span aria-live="polite">{number} / {count}</span></p>
            <button
              type="button"
              aria-label="Close fullscreen preview"
              onClick={() => setOpen(false)}
              className={styles.viewerButton}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className={styles.viewerBody}>
            <ArtImage
              src={current.url}
              alt={current.alt || name}
              fill
              sizes="100vw"
              className={styles.art}
            />
          </div>
          {count > 1 && (
            <div className={styles.viewerNav}>
              <button type="button" aria-label="Previous image" onClick={() => move(-1)} className={styles.viewerButton}>
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next image" onClick={() => move(1)} className={styles.viewerButton}>
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </dialog>
      )}
    </div>
  );
}
