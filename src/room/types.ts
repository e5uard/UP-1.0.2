export type Link = { id: string; label: string; href: string };

export type Item = { id: string; title: string; body: string; href: string };

export type Depth = {
  id: string;
  title: string;
  question: string;
  body: string;
  links: Link[];
  items: Item[];
};

export type Version = { n: number; at: number; by: string; what: string; held: Record<string, string> };

export type Situation = {
  id: string;
  name: string;
  face: number;
  people: string[];
  depths: Depth[];
  depthId: string;
  versions: Version[];
};
