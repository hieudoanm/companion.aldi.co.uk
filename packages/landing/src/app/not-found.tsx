import Link from 'next/link';
import type { FC } from 'react';

const NotFound: FC = () => (
  <main className="mx-auto w-full max-w-3xl px-5 py-24 text-center">
    <p className="text-primary m-0 font-mono text-sm font-bold">404</p>
    <h1 className="text-base-content mt-3 mb-0 text-4xl font-bold tracking-tight">
      Page not found
    </h1>
    <p className="text-base-content/60 mt-4">
      The page you requested is not part of this static export.
    </p>
    <Link href="/" className="btn btn-primary mt-8">
      Return home
    </Link>
  </main>
);

export default NotFound;
