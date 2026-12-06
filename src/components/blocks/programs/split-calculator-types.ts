/** Localised labels of the split calculator (SplitCalculator.astro); every string arrives already picked. */
export interface SplitCalculatorCopy {
  label: string;
  price: string;
  tier: string;
  buyerShare: string;
  buyerGets: string;
  memberGets: string;
  buyerPays: string;
  /** "{buyer}% to the buyer, {member}% to you, of a {cap}% cap" */
  summary: string;
  note: string;
}
