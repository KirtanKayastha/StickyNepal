"use client";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { CornerUpLeft, Loader2, Sticker } from "lucide-react";
import { ArtImage } from "@/components/art-image";
import type { Cutout } from "@/lib/cutouts";
import type { PeelScene } from "./sticker-peel-scene";
import styles from "./hero.module.css";

const STARTING_PEEL = 0.86;
type Preview = "static" | "loading" | "ready" | "unavailable";

export function StickerPeel({
  cutout, name, canPeel, hasCompanions, children
}: {
  cutout: Cutout;
  name: string;
  canPeel: boolean;
  hasCompanions: boolean;
  children: ReactNode;
}) {
  const [preview, setPreview] = useState<Preview>("static");
  const [peeled, setPeeled] = useState(false);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PeelScene | null>(null);
  const loadRef = useRef<AbortController | null>(null);
  const amount = useRef(0);
  const drag = useRef<{ id: number; x: number; y: number; initial: number; moved: boolean } | null>(null);

  useEffect(() => () => {
    loadRef.current?.abort();
    sceneRef.current?.dispose();
  }, []);

  function setPeel(value: number, immediate = false) {
    amount.current = value;
    sceneRef.current?.setPeel(value, immediate);
    setPeeled(value > 0);
  }

  async function toggle() {
    if (preview === "unavailable" || preview === "loading") return;
    if (sceneRef.current) {
      setPeel(amount.current > 0 ? 0 : STARTING_PEEL);
      return;
    }
    const canvas = canvasRef.current;
    const frame = artRef.current;
    const stage = stageRef.current;
    if (!canvas || !frame || !stage || loadRef.current) return;

    const controller = new AbortController();
    loadRef.current = controller;
    setPreview("loading");
    try {
      const { createPeelScene } = await import("./sticker-peel-scene");
      if (controller.signal.aborted) return;
      const scene = await createPeelScene({
        canvas, frame, stage, image: cutout.url, aspect: cutout.height / cutout.width,
        signal: controller.signal,
        onContextLost: () => {
          sceneRef.current = null;
          drag.current = null;
          setDragging(false);
          setPeeled(false);
          setPreview("unavailable");
        }
      });
      if (controller.signal.aborted) {
        scene.dispose();
        return;
      }
      sceneRef.current = scene;
      setPreview("ready");
      setPeel(STARTING_PEEL);
    } catch {
      if (!controller.signal.aborted) setPreview("unavailable");
    } finally {
      if (loadRef.current === controller) loadRef.current = null;
    }
  }

  function onPointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!sceneRef.current || event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, initial: amount.current, moved: false };
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    if (!start.moved && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return;
    start.moved = true;
    const distance = (start.x - event.clientX) / Math.max(90, event.currentTarget.clientWidth * 0.46);
    setPeel(Math.max(0, Math.min(1, start.initial + distance)), true);
  }

  function endDrag(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.type === "pointerup" && !start.moved) void toggle();
  }

  return (
    <div ref={stageRef} className={styles.stage} data-companions={hasCompanions || undefined}>
      <span className={styles.index} aria-hidden="true">StickyNepal / vinyl</span>
      {children}
      <div ref={artRef} className={styles.frontSticker} data-ready={preview === "ready" || undefined}>
        <ArtImage
          src={cutout.url}
          alt={name}
          width={cutout.width}
          height={cutout.height}
          sizes="(max-width: 760px) 48vw, 25vw"
          className={styles.frontImage}
          priority
        />
      </div>
      {canPeel && (
        <>
          <canvas
            ref={canvasRef}
            className={styles.stickerCanvas}
            data-ready={preview === "ready" || undefined}
            data-dragging={dragging || undefined}
            aria-hidden="true"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={endDrag}
          />
          <div className={styles.peelControls}>
            <span role="status" className={styles.peelHint}>
              {preview === "unavailable" ? "3D preview unavailable" : preview === "ready" ? "Drag to adjust" : ""}
            </span>
            <button
              type="button"
              onClick={toggle}
              className={styles.peelButton}
              data-peeled={peeled || undefined}
              data-activate-art={preview === "static" || undefined}
              aria-busy={preview === "loading"}
              aria-disabled={preview === "loading" || preview === "unavailable"}
            >
              {preview === "loading"
                ? <Loader2 size={16} className={styles.loadingIcon} aria-hidden="true" />
                : peeled ? <CornerUpLeft size={16} aria-hidden="true" /> : <Sticker size={16} aria-hidden="true" />}
              {preview === "loading" ? "Loading…" : peeled ? "Lay flat" : "Peel sticker"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
