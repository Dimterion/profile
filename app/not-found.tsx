import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
        Page not found
      </h1>

      <p className="mx-auto mt-4 max-w-prose text-neutral-600 dark:text-neutral-400">
        The page you are looking for does not exist or may have been moved.
      </p>

      <Link
        href="/"
        className="mt-8 inline-block rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-500 dark:border-neutral-700 dark:text-neutral-100 dark:hover:border-neutral-500"
      >
        Back to homepage
      </Link>
    </section>
  );
}
