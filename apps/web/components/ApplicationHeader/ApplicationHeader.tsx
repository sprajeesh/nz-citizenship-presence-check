/** Brand, title and subtitle only. Contextual actions live with the results. */
export function ApplicationHeader() {
  return (
    <header className="border-b border-border print:hidden">
      <div className="mx-auto flex max-w-[72rem] items-center gap-4 px-4 py-5 sm:px-6">
        <img src="/logo-mark.svg" alt="" width={44} height={44} className="shrink-0" />
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Kiwi Citizen Planner</h1>
          <p className="text-sm text-muted">
            NZ citizenship by grant: check your presence days and find the best date to apply.
          </p>
        </div>
      </div>
    </header>
  );
}
