import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f8fc] px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#1667c8]">
        404 — Lost Horizon
      </p>
      <h1 className="mt-3 font-[DM_Serif_Display] text-4xl font-normal tracking-tight text-[#0e1a2b] sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#3f4d63]">
        The page you requested does not exist on EstateHub.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-[#1667c8] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f52a6] active:scale-95"
      >
        Back to Home
      </Link>
    </main>
  );
}
