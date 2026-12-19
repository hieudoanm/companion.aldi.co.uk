import type { FC } from 'react';

const Loading: FC = () => (
  <main className="mx-auto grid min-h-80 w-full max-w-6xl place-items-center px-5 py-20">
    <span
      className="loading loading-spinner loading-lg text-primary"
      aria-label="Loading"
    />
  </main>
);

export default Loading;
