export type Link = { id: string; label: string; href: string };

export type Section = { id: string; label: string; body: string; links: Link[] };

export type Item = { id: string; title: string; body: string; href: string };

export type Scale = {
  id: string;
  title: string;
  sections?: Section[];
  items?: Item[];
};

export type Change = { id: string; at: number; what: string; before: string };

export type Situation = {
  name: string;
  people: string[];
  scales: Scale[];
  scaleId: string;
  changes: Change[];
};
