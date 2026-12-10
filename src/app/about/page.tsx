import Image from "next/image";
import { profile } from "@/profile";
import styles from "../portfolio.module.css";

export const metadata = { title: `About — ${profile.displayName}` };

const PERSONAL_PHOTOS = [
  { src: "/cat.jpg", alt: "My cat", caption: "My cat" },
  { src: "/miniature.jpg", alt: "Miniature building", caption: "Miniature building" },
  { src: "/night-sky.jpg", alt: "Stargazing", caption: "Stargazing" },
] as const;

/**
 * The human-facing twin of /api/profile. Because both read from
 * src/profile.ts, they agree by construction, which is exactly what the
 * course's "/about matches the API" check verifies.
 */
export default function AboutPage() {
  return (
    <main className={styles.page}>
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:gap-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photoPath}
          alt={profile.displayName}
          className="h-48 w-48 shrink-0 rounded-[18px] border border-line object-cover shadow-[0_6px_20px_rgba(32,48,31,0.05)] sm:h-56 sm:w-56"
        />
        <div>
          <p className={styles.kicker}>About</p>
          <h1 className={styles.headline}>{profile.displayName}</h1>
          <p className="mt-2 text-base text-muted sm:text-lg">
            From <span className="font-semibold text-ink">{profile.hometown}</span>
          </p>
          <p className={styles.prose}>{profile.bio}</p>
        </div>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>A few fun facts</h2>
        <ul className="mt-4 space-y-3">
          {profile.funFacts.map((fact) => (
            <li key={fact} className={styles.card} style={{ marginTop: 0 }}>
              <p className="m-0 text-[0.98rem] leading-[1.6] text-ink">{fact}</p>
            </li>
          ))}
        </ul>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PERSONAL_PHOTOS.map((photo) => (
            <figure key={photo.src} className="m-0">
              <div className="relative aspect-square overflow-hidden rounded-[18px] border border-line bg-surface shadow-[0_6px_20px_rgba(32,48,31,0.05)]">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2 text-center text-sm text-muted">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.card}>
          <h2 className={styles.sectionTitle}>A decision I&apos;m proud of</h2>
          <p className="mt-3 max-w-prose text-[0.98rem] leading-[1.65] italic text-muted">
            &ldquo;{profile.decisionImProudOf}&rdquo;
          </p>
        </div>
      </section>
    </main>
  );
}
