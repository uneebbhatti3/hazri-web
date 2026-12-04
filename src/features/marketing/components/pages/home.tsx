import { Bento } from "../home/bento";
import { Calculator } from "../home/calculator";
import { Comparison } from "../home/comparison";
import { DeepDive } from "../home/deep-dive";
import { Hero } from "../home/hero";
import { HomeFaq } from "../home/home-faq";
import { Hub } from "../home/hub";
import { Problem } from "../home/problem";
import { ProofRow } from "../home/proof-row";
import { Roles } from "../home/roles";
import { Steps } from "../home/steps";
import { Testimonials } from "../home/testimonials";
import { UrduShowcase } from "../home/urdu-showcase";

export function HomePage() {
  return (
    <>
      <Hero />
      <ProofRow />
      <Problem />
      <Steps />
      <Bento />
      <DeepDive />
      <Calculator />
      <Comparison />
      <Hub />
      <UrduShowcase />
      <Roles />
      <Testimonials />
      <HomeFaq />
    </>
  );
}
