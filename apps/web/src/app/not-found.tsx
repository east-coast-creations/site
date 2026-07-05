import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-parchment px-6 py-32">
      <div className="max-w-md text-center">
        <p className="eyebrow mb-4">404</p>
        <h1 className="font-display text-4xl">This page doesn't exist.</h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          The address may have changed — much like the homes we renovate.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/" className="btn-primary">
            Return Home
          </Link>
          <Link href="/portfolio/" className="btn-secondary">
            View Portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
