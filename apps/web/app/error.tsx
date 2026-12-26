'use client';

import { Button } from '@/components/Button/Button';
import { ErrorPanel } from '@/components/ErrorPanel/ErrorPanel';
import { clearRemembered, writeHash } from '@/lib/storage';

/**
 * Shown when a page fails to render. The error is not displayed or logged: it can contain what the
 * user typed, and nothing in it would help them.
 */
export default function PageError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-page px-4 py-10 sm:px-6">
      <ErrorPanel
        title="Something went wrong"
        actions={
          <>
            <Button
              title="Load the planner again with what you entered"
              variant="primary"
              onClick={() => retry()}
            >
              Try again
            </Button>
            <Button
              title="Delete your dates from this page and browser, then start again"
              variant="danger"
              onClick={() => {
                clearRemembered();
                writeHash(null);
                window.location.assign('/');
              }}
            >
              Clear saved data and start again
            </Button>
          </>
        }
      >
        This page could not be shown. Your dates are only ever kept in this browser and were not
        sent anywhere. Try again; if it keeps failing, clearing the saved data and starting again
        usually fixes it.
      </ErrorPanel>
    </main>
  );
}
