import type { Stamp } from "@scend/contracts";
import catalog from "@/fake-api/catalog.json";

const COLLECTION_SIZE = 100;

const EXTRA_FRAGRANCES: [brand: string, name: string][] = [
  ["Le Labo", "Santal 33"],
  ["Le Labo", "Another 13"],
  ["Le Labo", "Thé Noir 29"],
  ["Byredo", "Gypsy Water"],
  ["Byredo", "Mojave Ghost"],
  ["Byredo", "Bal d'Afrique"],
  ["Diptyque", "Philosykos"],
  ["Diptyque", "Do Son"],
  ["Diptyque", "Tam Dao"],
  ["Frédéric Malle", "Portrait of a Lady"],
  ["Frédéric Malle", "Carnal Flower"],
  ["Kilian", "Love, Don't Be Shy"],
  ["Maison Francis Kurkdjian", "Baccarat Rouge 540 Extrait"],
  ["Maison Francis Kurkdjian", "Aqua Universalis"],
  ["Maison Margiela", "Replica Lazy Sunday Morning"],
  ["Maison Margiela", "Replica Jazz Club"],
  ["Memo Paris", "Ithaque"],
  ["Memo Paris", "African Leather"],
  ["Hermès", "Un Jardin sur le Nil"],
  ["Hermès", "Terre d'Hermès"],
  ["Serge Lutens", "Ambre Sultan"],
  ["Serge Lutens", "Féminité du Bois"],
  ["Comme des Garçons", "Wonderwood"],
  ["Escentric Molecules", "Molecule 01"],
  ["Juliette Has a Gun", "Not a Perfume"],
  ["Glossier", "You"],
  ["Jo Malone London", "English Pear & Freesia"],
  ["Jo Malone London", "Peony & Blush Suede"],
  ["Acqua di Parma", "Colonia"],
  ["Initio", "Side Effect"],
  ["Parfums de Marly", "Delina"],
  ["Parfums de Marly", "Layton"],
  ["Creed", "Aventus"],
  ["Creed", "Silver Mountain Water"],
  ["Tom Ford", "Lost Cherry"],
  ["Tom Ford", "Tobacco Vanille"],
  ["Guerlain", "Shalimar"],
  ["Guerlain", "Mon Guerlain"],
  ["Yves Saint Laurent", "Libre"],
  ["Prada", "Paradoxe"],
  ["Valentino", "Born in Roma Donna"],
  ["Narciso Rodriguez", "For Her"],
  ["Lancôme", "La Vie est Belle"],
  ["Mugler", "Alien"],
  ["Viktor&Rolf", "Flowerbomb"],
  ["Maison Crivelli", "Hibiscus Mahajád"],
  ["Ormonde Jayne", "Ta'if"],
  ["Penhaligon's", "Halfeti"],
  ["Nishane", "Hacivat"],
  ["Xerjoff", "Naxos"],
  ["Amouage", "Interlude Man"],
  ["Vilhelm Parfumerie", "Dear Polly"],
  ["Ellis Brooklyn", "Myth"],
  ["Imaginary Authors", "Memoirs of a Trespasser"],
  ["D.S. & Durga", "Debaser"],
  ["Zara", "Red Temptation"],
  ["Heretic", "Dirty Grass"],
  ["Sana Jardin", "Berber Blonde"],
  ["L'Artisan Parfumeur", "Mûre et Musc"],
];

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

// The prototype has eight drawn stamps, so the other 92 reuse their pictures under real catalog names.
export function buildMockCollection(saved: Stamp[]): Stamp[] {
  if (saved.length === 0) {
    return [];
  }

  const taken = new Set(saved.map((stamp) => slug(`${stamp.fragrance.brand.name} ${stamp.fragrance.name}`)));
  const names = [
    ...catalog.map((entry) => [entry.brand, entry.name] as [string, string]),
    ...EXTRA_FRAGRANCES,
  ].filter(([brand, name]) => {
    const id = slug(`${brand} ${name}`);

    if (taken.has(id)) {
      return false;
    }

    taken.add(id);

    return true;
  });
  const extras = names.slice(0, COLLECTION_SIZE - saved.length).map(([brand, name], index): Stamp => {
    const source = saved[index % saved.length]!;

    return {
      ...source,
      id: `mock-${slug(brand)}-${slug(name)}`,
      fragrance: {
        ...source.fragrance,
        id: `mock-fragrance-${slug(brand)}-${slug(name)}`,
        name,
        brand: { id: `mock-brand-${slug(brand)}`, name: brand },
      },
    };
  });

  return [...saved, ...extras];
}
