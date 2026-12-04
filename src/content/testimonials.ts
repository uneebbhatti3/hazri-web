/**
 * Quotes from schools. The home page shows the testimonials section only when
 * this list has entries.
 */
export type Testimonial = {
  name: string;
  role: string;
  school: string;
  city: string;
  quote: string;
  /** Path under /public, for example "/images/people/ayesha.webp". */
  photo?: string;
};

export const testimonials: readonly Testimonial[] = [];
