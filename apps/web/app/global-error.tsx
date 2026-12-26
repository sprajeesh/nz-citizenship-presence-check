'use client';

import { Button } from '@/components/Button/Button';
import { ErrorPanel } from '@/components/ErrorPanel/ErrorPanel';
import './globals.css';

/** Last resort when the root layout itself fails. It replaces the layout, so it brings its own <html>. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-NZ">
      <body className="min-h-screen antialiased">
        <main className="mx-auto max-w-page px-4 py-10 sm:px-6">
          <ErrorPanel
            title="Something went wrong"
            actions={
              <Button title="Start the planner again" variant="primary" onClick={() => retry()}>
                Try again
              </Button>
            }
          >
            The planner could not start. Your dates are only ever kept in this browser and were not
            sent anywhere. Try again, or reload the page.
          </ErrorPanel>
        </main>
      </body>
    </html>
  );
}
