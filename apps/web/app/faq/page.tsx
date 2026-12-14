import type { Metadata } from 'next';
import { InfoPageShell } from '@/components/InfoPageShell/InfoPageShell';
import { BRAND_NAME } from '@/lib/brand';
import { FAQ_GROUPS } from '@/lib/faq';

export const metadata: Metadata = {
  title: `FAQ | ${BRAND_NAME}`,
  description:
    'Answers about the NZ citizenship presence rule, how the planner counts days, and your privacy.',
};

export default function FaqPage() {
  return (
    <InfoPageShell
      path="/faq"
      title="Frequently asked questions"
      subtitle="How the presence rule is counted, how to use the planner, and what happens to your dates."
    >
      <div className="grid items-start gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="FAQ topics" className="lg:sticky lg:top-8">
          <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {FAQ_GROUPS.map((group) => (
              <li key={group.id}>
                <a
                  href={`#${group.id}`}
                  data-scroll-to={group.id}
                  className="inline-flex min-h-control items-center rounded-control border border-border bg-surface px-3 text-sm font-medium hover:border-accent lg:w-full"
                >
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-10">
          {FAQ_GROUPS.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className="scroll-mt-8"
            >
              <h2 id={`${group.id}-heading`} className="mb-4 text-xl font-semibold">
                {group.title}
              </h2>
              <div className="space-y-3">
                {group.items.map((item) => (
                  <details
                    key={item.id}
                    className="group rounded-card border border-border bg-surface open:border-border-strong"
                  >
                    <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-4 rounded-card px-5 py-3 font-medium [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-accent transition-transform group-open:rotate-180"
                      >
                        ▾
                      </span>
                    </summary>
                    <p className="max-w-3xl px-5 pb-4 text-muted">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </InfoPageShell>
  );
}
