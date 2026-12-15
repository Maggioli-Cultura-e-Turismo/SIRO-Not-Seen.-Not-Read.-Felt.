// Struttura dei contenuti. Ogni testo ha la versione italiana e, nel blocco `en:`, quella inglese.
// Opere: un file .md per opera in src/content/opere/ (testo sotto i trattini = didascalia estesa in italiano).
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const SERIE = {
  felt: { it: 'Not seen, not read, felt', en: 'Not seen, not read, felt' },
  'dont-judge': { it: 'Don’t judge', en: 'Don’t judge' },
  money: { it: 'Money', en: 'Money' },
  ljubav: { it: 'Ljubav', en: 'Ljubav' },
  'parole-e-potere': { it: 'Parole e potere', en: 'Words and power' },
  'griglie-di-lettere': { it: 'Griglie di lettere', en: 'Letter grids' },
  wool: { it: 'Wool', en: 'Wool' },
  art: { it: 'Art', en: 'Art' },
  'altre-opere': { it: 'Altre opere', en: 'Other works' },
  'su-richiesta': { it: 'Custom work', en: 'Custom work' },
} as const;
export type Serie = keyof typeof SERIE;

const opere = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/opere' }),
  schema: ({ image }) =>
    z.object({
      titolo: z.string(),
      serie: z.enum(Object.keys(SERIE) as [Serie, ...Serie[]]),
      ordine: z.number(),
      immagine: image(),
      alt: z.string(),
      tecnica: z.string().nullish(),
      supporto: z.string().nullish(),
      altezza: z.number().nullish(), // cm
      base: z.number().nullish(), // cm
      // testo libero per dittici e polittici; se presente sostituisce altezza × base nella didascalia
      misureTesto: z.string().nullish(),
      data: z.string().nullish(),
      dettagli: z.array(z.object({ immagine: image(), alt: z.string() })).nullish(),
      pubblicata: z.boolean().default(true),
      note: z.string().nullish(), // note interne, non compaiono sul sito
      en: z
        .object({
          titolo: z.string().nullish(), // solo se diverso dall'italiano
          alt: z.string().nullish(),
          tecnica: z.string().nullish(),
          misureTesto: z.string().nullish(),
          data: z.string().nullish(),
          didascalia: z.string().nullish(), // didascalia estesa in inglese
          dettagli: z.array(z.string()).nullish(), // testi alternativi delle foto di dettaglio
          ritraduci: z.boolean().nullish(), // non più usato, tollerato nei file vecchi
        })
        .nullish()
        .transform((v) => v ?? {}),
    }),
});

const testoEn = z
  .object({ titolo: z.string().nullish(), alt: z.string().nullish(), testo: z.string().nullish(), sottotitolo: z.string().nullish() })
  .nullish()
  .transform((v) => v ?? {});

const allestimenti = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/allestimenti' }),
  schema: ({ image }) => z.object({ titolo: z.string(), ordine: z.number(), immagine: image(), alt: z.string(), en: testoEn }),
});

const pagine = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pagine' }),
  schema: z.object({ titolo: z.string(), sottotitolo: z.string().nullish(), en: testoEn }),
});

// Capitoli dei progetti in Home: testo dell'artista + opere abbinate.
const capitoli = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/capitoli' }),
  schema: z.object({
    titolo: z.string(),
    progetto: z.string().default('not-seen'), // id del progetto in src/data/sito.json
    ordine: z.number(),
    // colore della parete della sala: bianco, giallo, rosso, verde, azzurro, blu, fucsia, nero
    parete: z.enum(['bianco', 'giallo', 'rosso', 'verde', 'azzurro', 'blu', 'fucsia', 'nero']).default('bianco'),
    opere: z.array(reference('opere')).default([]),
    en: testoEn,
  }),
});

export const collections = { opere, allestimenti, pagine, capitoli };
