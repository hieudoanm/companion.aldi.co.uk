'use client';

import type { FC } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const GlobalError: FC<GlobalErrorProps> = ({ error, reset }) => (
  <html lang="en-GB">
    <body>
      <main
        style={{
          padding: '4rem',
          fontFamily: 'system-ui',
          textAlign: 'center',
        }}>
        <h1 style={{ color: '#dc2626' }}>Something went wrong</h1>
        <p>{error.message}</p>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </main>
    </body>
  </html>
);

export default GlobalError;
