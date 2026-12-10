import Image from "next/image";
import { profile } from "@/profile";
import styles from "../portfolio.module.css";

export const metadata = { title: `About — ${profile.displayName}` };

const PERSONAL_PHOTOS = [
  { src: "/cat.jpg", alt: "My cat, Heaven", caption: "My cat - Heaven" },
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
          <p className="mt-3 w-full text-left text-[0.98rem] leading-[1.65] text-muted">
            {profile.decisionImProudOf}
          </p>
        </div>
      </section>
    </main>
  );
}
