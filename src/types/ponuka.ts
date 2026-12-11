/**
 * Slugs of the four combination pages (/ponuka/<slug>). Each has its own
 * route in App.tsx, declared before the generic /ponuka/:kategoriaSlug.
 */
export type PonukaKombinaciaId =
  | 'vzdelavanie-cirkus'
  | 'vzdelavanie-hudba'
  | 'vystupenia-cirkus'
  | 'vystupenia-hudba';

/** Route path of a combination page. */
export type PonukaKombinaciaPath = `/ponuka/${PonukaKombinaciaId}`;
