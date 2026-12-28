import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./sections.module.css";

export function StudioNote() {
  return (
    <section id="manifesto" aria-labelledby="studio-heading" className={styles.studio}>
      <div className={`container-x ${styles.studioGrid}`}>
        <div>
          <p className={styles.sectionLabel}>StickyNepal / The studio</p>
          <h2 id="studio-heading">Made in <em>Kathmandu.</em></h2>
        </div>
        <div>
          <p>We make small-batch stickers, badges and prints from Kathmandu. Have a design of your own? Talk to us about a custom run.</p>
          <div className={styles.studioLinks}>
            <Link className={styles.textLink} href="/about">About us <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link className={styles.textLink} href="/contact?topic=Custom%20stickers#write">Custom stickers <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
