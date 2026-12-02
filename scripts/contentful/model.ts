/**
 * Model treści bloga i realizacji. Konfiguracja: docs/CONTENTFUL.md.
 */

type Validation = Record<string, unknown>;
export type FieldDef = {
  id: string;
  name: string;
  type: "Symbol" | "Text" | "RichText" | "Integer" | "Number" | "Date" | "Boolean" | "Link" | "Array";
  linkType?: "Entry" | "Asset";
  items?: { type: "Symbol" | "Link"; linkType?: "Entry" | "Asset"; validations?: Validation[] };
  required?: boolean;
  localized?: boolean;
  validations?: Validation[];
};
export type ContentTypeDef = { id: string; name: string; description: string; displayField: string; fields: FieldDef[] };

const text = (id: string, name: string, required = false, validations: Validation[] = []): FieldDef => ({
  id,
  name,
  type: "Symbol",
  required,
  validations,
});
const longText = (id: string, name: string, required = false): FieldDef => ({ id, name, type: "Text", required });
const slug = (): FieldDef => text("slug", "Slug (adres URL)", true, [
  { unique: true },
  { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" }, message: "Tylko małe litery, cyfry i myślniki" },
]);
const mediaTypes = [{ linkMimetypeGroup: ["image", "video"] }];
const cover = (): FieldDef => ({
  id: "cover",
  name: "Główne zdjęcie lub film",
  type: "Link",
  linkType: "Asset",
  validations: mediaTypes,
});
const gallery = (): FieldDef => ({
  id: "gallery",
  name: "Galeria zdjęć i filmów",
  type: "Array",
  items: { type: "Link", linkType: "Asset", validations: mediaTypes },
});

export const BLOG_CATEGORIES = ["Social Media", "Strony WWW", "Pozycjonowanie", "Kampanie Ads", "Branding", "Inne"];
const CAPABILITIES = ["social-media", "strony-www", "pozycjonowanie", "kampanie-ads", "branding"];

export const contentTypes: ContentTypeDef[] = [
  {
    id: "blogPost",
    name: "Wpis na blogu",
    description: "Wpis: lista /blog i podstrona /blog/[slug].",
    displayField: "title",
    fields: [
      slug(),
      text("title", "Tytuł", true),
      longText("excerpt", "Zajawka (lista + opis w Google)", true),
      text("category", "Kategoria", true, [{ in: BLOG_CATEGORIES }]),
      { id: "date", name: "Data publikacji", type: "Date", required: true },
      { id: "readingTime", name: "Czas czytania (min)", type: "Integer", validations: [{ range: { min: 1 } }] },
      text("author", "Autor (imię i nazwisko)"),
      cover(),
      gallery(),
      { id: "body", name: "Treść", type: "RichText", required: true },
    ],
  },
  {
    id: "realisation",
    name: "Realizacja",
    description: "Realizacja na liście /realisations i podstronie /realisations/[slug].",
    displayField: "title",
    fields: [
      slug(),
      text("title", "Tytuł", true),
      text("client", "Klient", true),
      text("capability", "Usługa", true, [{ in: CAPABILITIES }]),
      { id: "year", name: "Rok", type: "Integer", required: true, validations: [{ range: { min: 1900, max: 9999 } }] },
      longText("summary", "Opis realizacji i efektów", true),
      text("url", "Adres projektu na żywo", false, [{ regexp: { pattern: "^https?://\\S+$" } }]),
      cover(),
      gallery(),
    ],
  },
];
