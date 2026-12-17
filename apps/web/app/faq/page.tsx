import type { Metadata } from 'next';
import { AnchorNav } from '@/components/AnchorNav/AnchorNav';
import { Disclosure } from '@/components/Disclosure/Disclosure';
import { InfoPageShell } from '@/components/InfoPageShell/InfoPageShell';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd/JsonLd';
import { FAQ_GROUPS } from '@/lib/faq';

export const metadata: Metadata = pageMetadata({
  title: 'FAQ',
  description:
    'Answers about the NZ citizenship presence rule, how the planner counts days, and your privacy.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd()} />
      <InfoPageShell
        path="/faq"
        title="Frequently asked questions"
        subtitle="How the presence rule is counted, how to use the planner, and what happens to your dates."
      >
        <div className="grid items-start gap-8 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
          <AnchorNav
            label="FAQ topics"
            items={FAQ_GROUPS.map((g) => ({ id: g.id, label: g.title }))}
          />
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
                    <Disclosure key={item.id} summary={item.question}>
                      <p className="max-w-3xl text-muted">{item.answer}</p>
                    </Disclosure>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </InfoPageShell>
    </>
  );
}
