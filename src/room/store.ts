import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emptyDepths, seed } from "./seed";
import type { Item, Situation } from "./types";

const uid = () => crypto.randomUUID().slice(0, 8);

export function blankSituation(name: string, face: number): Situation {
  return {
    id: uid(),
    name,
    face,
    people: [],
    depthId: "reality",
    versions: [],
    depths: emptyDepths(),
  };
}

function heldOf(sit: Situation) {
  return Object.fromEntries(sit.depths.map((depth) => [depth.id, depth.body]));
}

function upgrade(raw: Partial<Situation>): Situation {
  if (raw.depths?.length === 14) {
    return {
      id: raw.id || uid(),
      name: raw.name || "Situation",
      face: raw.face ?? 0,
      people: raw.people ?? [],
      depths: raw.depths,
      depthId: raw.depths.some((depth) => depth.id === raw.depthId) ? (raw.depthId as string) : raw.depths[0].id,
      versions: raw.versions ?? [],
    };
  }
  const base = raw.name === "UserPlace" ? structuredClone(seed) : blankSituation(raw.name || "Situation", raw.face ?? 0);
  return { ...base, id: raw.id || base.id, name: raw.name || base.name, face: raw.face ?? base.face, people: raw.people ?? [] };
}

interface State {
  situations: Situation[];
  currentId: string;
  you: string;
  setYou: (name: string) => void;
  setName: (name: string) => void;
  setFace: (face: number) => void;
  addPerson: (name: string) => void;
  removePerson: (name: string) => void;
  setDepth: (id: string) => void;
  openSituation: (id: string) => void;
  createSituation: (name: string) => void;
  editDepth: (id: string, body: string) => void;
  addLink: (depthId: string, href: string, label?: string) => void;
  removeLink: (depthId: string, linkId: string) => void;
  editItem: (itemId: string, patch: Partial<Pick<Item, "title" | "body" | "href">>) => void;
  addItem: (title: string, body: string, href: string) => string | null;
  removeItem: (itemId: string) => void;
}

function mapCurrent(situations: Situation[], currentId: string, fn: (sit: Situation) => Situation) {
  return situations.map((sit) => (sit.id === currentId ? fn(sit) : sit));
}

export const useSit = create<State>()(
  persist(
    (set) => ({
      situations: [structuredClone(seed)],
      currentId: seed.id,
      you: "",

      setYou: (you) => set({ you }),
      setName: (name) => set((s) => ({ situations: mapCurrent(s.situations, s.currentId, (sit) => ({ ...sit, name })) })),
      setFace: (face) => set((s) => ({ situations: mapCurrent(s.situations, s.currentId, (sit) => ({ ...sit, face })) })),

      addPerson: (name) =>
        set((s) => {
          const person = name.trim();
          if (!person) return s;
          return {
            situations: mapCurrent(s.situations, s.currentId, (sit) =>
              sit.people.includes(person) ? sit : { ...sit, people: [...sit.people, person] },
            ),
          };
        }),

      removePerson: (name) =>
        set((s) => ({
          situations: mapCurrent(s.situations, s.currentId, (sit) => ({ ...sit, people: sit.people.filter((p) => p !== name) })),
        })),

      setDepth: (depthId) => set((s) => ({ situations: mapCurrent(s.situations, s.currentId, (sit) => ({ ...sit, depthId })) })),
      openSituation: (currentId) => set({ currentId }),

      createSituation: (name) =>
        set((s) => {
          const title = name.trim();
          if (!title) return s;
          const sit = blankSituation(title, s.situations.length % 6);
          return { situations: [...s.situations, sit], currentId: sit.id };
        }),

      editDepth: (id, body) =>
        set((s) => ({
          situations: mapCurrent(s.situations, s.currentId, (sit) => {
            const depth = sit.depths.find((item) => item.id === id);
            if (!depth || depth.body === body) return sit;
            const n = (sit.versions[0]?.n ?? 0) + 1;
            return {
              ...sit,
              depths: sit.depths.map((item) => (item.id === id ? { ...item, body } : item)),
              versions: [{ n, at: Date.now(), by: s.you.trim() || "You", what: depth.title, held: heldOf(sit) }, ...sit.versions].slice(0, 24),
            };
          }),
        })),

      addLink: (depthId, href, label) =>
        set((s) => {
          const clean = href.trim();
          if (!clean) return s;
          const text = (label || clean.split("/").filter(Boolean).pop() || clean).trim();
          return {
            situations: mapCurrent(s.situations, s.currentId, (sit) => ({
              ...sit,
              depths: sit.depths.map((depth) =>
                depth.id === depthId ? { ...depth, links: [...depth.links, { id: uid(), label: text, href: clean }] } : depth,
              ),
            })),
          };
        }),

      removeLink: (depthId, linkId) =>
        set((s) => ({
          situations: mapCurrent(s.situations, s.currentId, (sit) => ({
            ...sit,
            depths: sit.depths.map((depth) =>
              depth.id === depthId ? { ...depth, links: depth.links.filter((link) => link.id !== linkId) } : depth,
            ),
          })),
        })),

      editItem: (itemId, patch) =>
        set((s) => ({
          situations: mapCurrent(s.situations, s.currentId, (sit) => ({
            ...sit,
            depths: sit.depths.map((depth) => ({
              ...depth,
              items: depth.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
            })),
          })),
        })),

      addItem: (title, body, href) => {
        const name = title.trim();
        if (!name) return null;
        const id = uid();
        set((s) => ({
          situations: mapCurrent(s.situations, s.currentId, (sit) => ({
            ...sit,
            depths: sit.depths.map((depth) =>
              depth.id === sit.depthId ? { ...depth, items: [...depth.items, { id, title: name, body: body.trim(), href: href.trim() }] } : depth,
            ),
          })),
        }));
        return id;
      },

      removeItem: (itemId) =>
        set((s) => ({
          situations: mapCurrent(s.situations, s.currentId, (sit) => ({
            ...sit,
            depths: sit.depths.map((depth) => ({ ...depth, items: depth.items.filter((item) => item.id !== itemId) })),
          })),
        })),
    }),
    {
      name: "ikigair-live",
      version: 4,
      skipHydration: true,
      partialize: (s) => ({ situations: s.situations, currentId: s.currentId, you: s.you }),
      migrate: (persisted) => {
        const state = persisted as { situation?: Situation; situations?: Situation[]; currentId?: string; you?: string };
        const list = state.situations ?? (state.situation ? [state.situation] : []);
        if (!list.length) return { situations: [structuredClone(seed)], currentId: seed.id, you: state.you ?? "" };
        const situations = list.map((sit) => upgrade(sit));
        return { situations, currentId: situations.some((sit) => sit.id === state.currentId) ? state.currentId : situations[0].id, you: state.you ?? "" };
      },
    },
  ),
);
