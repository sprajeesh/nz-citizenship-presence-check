import { Card } from '@/components/Card/Card';
import { Footer } from '@/components/Footer/Footer';
import { JsonLd } from '@/components/JsonLd/JsonLd';
import { LinkButton } from '@/components/LinkButton/LinkButton';
import { PlannerContainer } from '@/containers/PlannerContainer/PlannerContainer';
import { homeJsonLd } from '@/lib/seo';

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <PlannerContainer />
      {/* --i:6 puts this after the capped 5-step column cascade (delay = base + 6 x 320ms). */}
      <section
        aria-labelledby="how-rule-works"
        className="kcp-rise mx-auto max-w-page px-4 pb-10 [--i:6] [--kcp-base:300ms] sm:px-6"
      >
        <Card title="How the NZ citizenship presence rule works">
          <h2 id="how-rule-works" className="sr-only">
            How the NZ citizenship presence rule works
          </h2>
          <p className="max-w-3xl text-muted">
            For New Zealand citizenship by grant you need at least 240 days in New Zealand in each
            of the five 12-month periods before you apply, and at least 1,350 days across all five.
            Enter your residence start date and trips outside New Zealand and this free planner
            shows whether you meet the rule today, how many spare days you have, and the best date
            to apply. Your dates stay in your browser.
          </p>
          <p className="mt-3">
            <LinkButton href="/faq" data-carry-plan>
              Read the FAQ
            </LinkButton>
          </p>
        </Card>
      </section>
      <Footer />
    </>
  );
}
