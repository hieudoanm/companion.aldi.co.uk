'use client';

import type { FC } from 'react';
import { PiWarningOctagon } from 'react-icons/pi';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ErrorPage: FC<ErrorPageProps> = ({ error, reset }) => (
  <main className="mx-auto w-full max-w-3xl px-5 py-24 text-center">
    <PiWarningOctagon
      className="text-error mx-auto h-12 w-12"
      aria-hidden="true"
    />
    <h1 className="text-error m-0 mt-4 text-4xl font-bold tracking-tight">
      Something went wrong
    </h1>
    <p className="text-base-content/60 mt-4">{error.message}</p>
    <button type="button" className="btn btn-primary mt-8" onClick={reset}>
      Try again
    </button>
  </main>
);

export default ErrorPage;
