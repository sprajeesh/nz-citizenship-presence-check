import { Card } from '@/components/Card/Card';
import { Footer } from '@/components/Footer/Footer';
import { JsonLd } from '@/components/JsonLd/JsonLd';
import { LinkButton } from '@/components/LinkButton/LinkButton';
import { PlannerContainer } from '@/containers/PlannerContainer/PlannerContainer';
import { FAQ_GROUPS } from '@/lib/faq';
import { homeJsonLd } from '@/lib/seo';

/** Answers repeated on the home page, taken from the FAQ so the wording has one source. */
const FAQ_ITEMS = FAQ_GROUPS.flatMap((group) => group.items);
const pick = (ids: string[]) => FAQ_ITEMS.filter((item) => ids.includes(item.id));
const SECTIONS = [
  { heading: 'How your days are counted', items: pick(['periods', 'edge-days', 'visa-start']) },
  { heading: 'Common questions', items: pick(['official', 'other-requirements']) },
];

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <PlannerContainer
        about={
          <Card title="How the NZ citizenship presence rule works" titleId="how-rule-works">
            <p className="max-w-3xl text-muted">
              For New Zealand citizenship by grant you need at least 240 days in New Zealand in each
              of the five 12-month periods before you apply, and at least 1,350 days across all
              five. Enter your residence start date and trips outside New Zealand and this free
              planner shows whether you meet the rule today, how many spare days you have, and the
              best date to apply. Your dates stay in your browser.
            </p>
            {SECTIONS.map((section) => (
              <div key={section.heading}>
                <h3 className="mt-5 text-subtitle">{section.heading}</h3>
                {section.items.map((item) => (
                  <div key={item.id} className="mt-3">
                    <h4 className="font-medium">{item.question}</h4>
                    <p className="max-w-3xl text-muted">{item.answer}</p>
                  </div>
                ))}
              </div>
            ))}
            <p className="mt-4">
              <LinkButton
                title="Answers about the presence rule, the planner and your privacy"
                href="/faq"
                data-carry-plan
              >
                Read the FAQ
              </LinkButton>
            </p>
          </Card>
        }
      />
      <Footer />
    </>
  );
}
