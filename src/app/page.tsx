import Link from "next/link";
import { profile } from "@/profile";
import { Guestbook } from "@/components/Guestbook";
import styles from "./portfolio.module.css";

/**
 * Your home page. It's already personalized: everything here reads from
 * src/profile.ts. The "portfolio of decision services" section below is the
 * scaffold the course expects: each lane's challenge fills in one slot.
 */

const SERVICES = [
  {
    lane: 2,
    display: "01",
    title: "Reasoning & Uncertainty",
    href: "/reasoning",
    blurb: "Audits syllogisms, updates on base rates, reads Bernoulli businesses.",
  },
  {
    lane: 3,
    display: "02",
    title: "Decision Simulator",
    href: "/simulator",
    blurb: "Simulates investment games and recommends the growth-optimal stake.",
  },
  {
    lane: 4,
    display: "03",
    title: "Causality Audit",
    href: "/causality",
    blurb: "Tells forks from pipes from colliders, and when to stratify.",
  },
  {
    lane: 5,
    display: "04",
    title: "Capstone: Live Decision Service",
    href: "/capstone",
    blurb: "A full advocacy report on a real decision domain, backed by data.",
  },
];

export default function HomePage() {
  return (
    <main className={styles.page}>
      <p className={styles.kicker}>{profile.tagline}</p>
      <h1 className={styles.headline}>{profile.displayName}</h1>
      <p className={styles.lede}>{profile.bio}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href="https://github.com/Sebonti-Mahnaz"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-[18px] border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink shadow-[0_6px_20px_rgba(32,48,31,0.05)] transition hover:border-accent hover:text-accent"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="currentColor"
            className="shrink-0"
          >
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
          </svg>
          View my GitHub
        </a>
        <a
          href={`mailto:${profile.email}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-[18px] border border-line bg-surface px-3.5 py-2 text-sm font-medium text-ink shadow-[0_6px_20px_rgba(32,48,31,0.05)] transition hover:border-accent hover:text-accent"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            width="16"
            height="16"
            fill="currentColor"
            className="shrink-0"
          >
            <path d="M1.75 2A1.75 1.75 0 0 0 0 3.75v8.5C0 13.216.784 14 1.75 14h12.5A1.75 1.75 0 0 0 16 12.25v-8.5A1.75 1.75 0 0 0 14.25 2H1.75ZM1.5 3.75a.25.25 0 0 1 .25-.25h12.5a.25.25 0 0 1 .25.25v.817L8.322 8.544a.75.75 0 0 1-.644 0L1.5 4.567Zm0 2.575v5.925c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V6.325L8.822 9.794a2.25 2.25 0 0 1-1.644 0Z" />
          </svg>
          Contact me
        </a>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>A portfolio of decision services</h2>

        <ul className={styles.projectGrid}>
          {SERVICES.map((s) => (
            <li key={s.lane} className={styles.projectCard}>
              <p className={styles.projectEyebrow}>{s.display}</p>
              <h3 className={styles.projectTitle}>
                <Link href={s.href}>{s.title}</Link>
              </h3>
              <p className={styles.projectBlurb}>{s.blurb}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Guestbook</h2>
        <p className={`${styles.prose} ${styles.muted}`}>
          Thanks for stopping by! I&apos;d love to hear your thoughts, feedback, or even just a
          little hello. Feel free to leave a message below!

        </p>
        <Guestbook />
      </section>
    </main>
  );
}
