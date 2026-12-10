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
