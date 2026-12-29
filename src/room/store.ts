import { create } from "zustand";
import { persist } from "zustand/middleware";
import { fresh } from "./seed";
import type { Change, Item, Scale, Situation } from "./types";

const uid = () => crypto.randomUUID().slice(0, 8);

function withScales(s: Situation, scales: Scale[], change?: Change): Situation {
  return { ...s, scales, changes: change ? [change, ...s.changes] : s.changes };
}

interface Sit {
  situation: Situation;
  you: string;
  setYou: (name: string) => void;
  setName: (name: string) => void;
  addPerson: (name: string) => void;
  removePerson: (name: string) => void;
  setScale: (id: string) => void;
  editSection: (sectionId: string, body: string) => void;
  addLink: (sectionId: string, href: string) => void;
  removeLink: (sectionId: string, linkId: string) => void;
  editItem: (itemId: string, patch: Partial<Pick<Item, "title" | "body" | "href">>) => void;
  addItem: (title: string, body: string, href: string) => void;
  removeItem: (itemId: string) => void;
  addScale: (title: string) => void;
  removeScale: (id: string) => void;
}

export const useSit = create<Sit>()(
  persist(
    (set) => ({
      situation: fresh(),
      you: "",

      setYou: (you) => set({ you }),
      setName: (name) => set((s) => ({ situation: { ...s.situation, name } })),

      addPerson: (name) =>
        set((s) => {
          const person = name.trim();
          if (!person || s.situation.people.includes(person)) return s;
          return { situation: { ...s.situation, people: [...s.situation.people, person] } };
        }),

      removePerson: (name) =>
        set((s) => ({ situation: { ...s.situation, people: s.situation.people.filter((p) => p !== name) } })),

      setScale: (scaleId) => set((s) => ({ situation: { ...s.situation, scaleId } })),

      editSection: (sectionId, body) =>
        set((s) => {
          let before = "";
          let label = "";
          const scales = s.situation.scales.map((scale) => {
            if (!scale.sections) return scale;
            return {
              ...scale,
              sections: scale.sections.map((section) => {
                if (section.id !== sectionId || section.body === body) return section;
                before = section.body;
                label = section.label;
                return { ...section, body };
              }),
            };
          });
          if (!label) return s;
          return {
            situation: withScales(s.situation, scales, { id: uid(), at: Date.now(), what: label, before }),
          };
        }),

      addLink: (sectionId, href) =>
        set((s) => {
          const clean = href.trim();
          if (!clean) return s;
          const label = clean.split("/").filter(Boolean).pop() || clean;
          const scales = s.situation.scales.map((scale) =>
            scale.sections
              ? {
                  ...scale,
                  sections: scale.sections.map((section) =>
                    section.id === sectionId ? { ...section, links: [...section.links, { id: uid(), label, href: clean }] } : section,
                  ),
                }
              : scale,
          );
          return { situation: withScales(s.situation, scales, { id: uid(), at: Date.now(), what: `Link on ${label}`, before: "" }) };
        }),

      removeLink: (sectionId, linkId) =>
        set((s) => ({
          situation: {
            ...s.situation,
            scales: s.situation.scales.map((scale) =>
              scale.sections
                ? {
                    ...scale,
                    sections: scale.sections.map((section) =>
                      section.id === sectionId ? { ...section, links: section.links.filter((link) => link.id !== linkId) } : section,
                    ),
                  }
                : scale,
            ),
          },
        })),

      editItem: (itemId, patch) =>
        set((s) => {
          let changed = false;
          const scales = s.situation.scales.map((scale) => {
            if (!scale.items) return scale;
            return {
              ...scale,
              items: scale.items.map((item) => {
                if (item.id !== itemId) return item;
                const next = { ...item, ...patch };
                if (next.title === item.title && next.body === item.body && next.href === item.href) return item;
                changed = true;
                return next;
              }),
            };
          });
          if (!changed) return s;
          return { situation: { ...s.situation, scales } };
        }),

      addItem: (title, body, href) =>
        set((s) => {
          const name = title.trim();
          if (!name) return s;
          const item: Item = { id: uid(), title: name, body: body.trim(), href: href.trim() };
          const scales = s.situation.scales.map((scale) =>
            scale.id === s.situation.scaleId && scale.items ? { ...scale, items: [...scale.items, item] } : scale,
          );
          return {
            situation: withScales(s.situation, scales, { id: uid(), at: Date.now(), what: name, before: "Added at this scale." }),
          };
        }),

      removeItem: (itemId) =>
        set((s) => {
          let title = "";
          const scales = s.situation.scales.map((scale) => {
            if (!scale.items) return scale;
            const found = scale.items.find((item) => item.id === itemId);
            if (found) title = found.title;
            return { ...scale, items: scale.items.filter((item) => item.id !== itemId) };
          });
          if (!title) return s;
          return { situation: withScales(s.situation, scales, { id: uid(), at: Date.now(), what: title, before: "Removed." }) };
        }),

      addScale: (title) =>
        set((s) => {
          const name = title.trim();
          if (!name) return s;
          const scale: Scale = { id: uid(), title: name, items: [] };
          return { situation: { ...s.situation, scales: [...s.situation.scales, scale], scaleId: scale.id } };
        }),

      removeScale: (id) =>
        set((s) => {
          const scale = s.situation.scales.find((item) => item.id === id);
          if (!scale || scale.sections) return s;
          const scales = s.situation.scales.filter((item) => item.id !== id);
          return {
            situation: {
              ...s.situation,
              scales,
              scaleId: s.situation.scaleId === id ? scales[0].id : s.situation.scaleId,
            },
          };
        }),
    }),
    { name: "ikigair-live", skipHydration: true, partialize: (s) => ({ situation: s.situation, you: s.you }) },
  ),
);
