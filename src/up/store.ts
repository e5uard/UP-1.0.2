import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Act, Confidence, Subject } from "./model";
import { vora } from "./model";

const uid = () => crypto.randomUUID().slice(0, 8);

const KINDS = new Set(["introduce", "adjust", "observe", "compare", "offer", "adopt", "revise", "share"]);

export function blankSubject(name: string, face: number): Subject {
  return { id: uid(), name, face, thingId: null, acts: [] };
}

interface State {
  subjects: Subject[];
  currentId: string;
  you: string;
  setYou: (name: string) => void;
  setName: (name: string) => void;
  setFace: (face: number) => void;
  createSubject: (name: string) => void;
  openSubject: (id: string) => void;
  selectThing: (id: string) => void;
  introduce: (name: string, origin: string, href: string, thingId?: string) => void;
  adjust: (thing: string, form: string) => void;
  observe: (thing: string, text: string, confidence: Confidence) => void;
  compare: (thing: string, other: string) => void;
  offer: (thing: string, text: string) => void;
  adopt: (offer: string) => void;
  revise: (text: string) => void;
  share: (thing: string, scope: string) => void;
  bring: (raw: unknown) => boolean;
}

function mapCurrent(subjects: Subject[], id: string, fn: (subject: Subject) => Subject) {
  return subjects.map((subject) => (subject.id === id ? fn(subject) : subject));
}

export const useUp = create<State>()(
  persist(
    (set, get) => {
      const who = () => get().you.trim() || "You";
      const push = (act: Act, thingId?: string) =>
        set((s) => ({
          subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
            ...subject,
            thingId: thingId ?? subject.thingId,
            acts: [...subject.acts, act],
          })),
        }));

      return {
        subjects: [structuredClone(vora)],
        currentId: vora.id,
        you: "",
        setYou: (you) => set({ you }),
        setName: (name) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({ ...subject, name })) })),
        setFace: (face) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({ ...subject, face })) })),
        openSubject: (currentId) => set({ currentId }),
        selectThing: (thingId) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({ ...subject, thingId })) })),
        createSubject: (name) =>
          set((s) => {
            const title = name.trim();
            if (!title) return s;
            const subject = blankSubject(title, s.subjects.length % 6);
            return { subjects: [...s.subjects, subject], currentId: subject.id };
          }),
        introduce: (name, origin, href, thingId) => {
          const title = name.trim();
          if (!title) return;
          const thing = thingId || uid();
          push({ id: uid(), at: Date.now(), by: who(), kind: "introduce", thing, name: title, origin: origin.trim(), href: href.trim() }, thing);
        },
        adjust: (thing, form) => {
          const next = form.trim();
          if (!thing || !next) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "adjust", thing, form: next });
        },
        observe: (thing, text, confidence) => {
          const note = text.trim();
          if (!thing || !note) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "observe", thing, text: note, confidence });
        },
        compare: (thing, other) => {
          if (!thing || !other || thing === other) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "compare", things: [thing, other] });
        },
        offer: (thing, text) => {
          const note = text.trim();
          if (!thing || !note) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "offer", thing, text: note });
        },
        adopt: (offer) => {
          if (!offer) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "adopt", offer });
        },
        revise: (text) => {
          const next = text.trim();
          if (!next) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "revise", text: next });
        },
        share: (thing, scope) => {
          const whoWith = scope.trim();
          if (!thing || !whoWith) return;
          push({ id: uid(), at: Date.now(), by: who(), kind: "share", thing, scope: whoWith });
        },
        bring: (raw) => {
          if (!raw || typeof raw !== "object") return false;
          const acts = (raw as { acts?: unknown }).acts;
          if (!Array.isArray(acts) || acts.some((act) => !act || typeof act !== "object" || !KINDS.has(String((act as Act).kind)) || typeof (act as Act).id !== "string")) return false;
          const introduced = (acts as Act[]).filter((act) => act.kind === "introduce");
          const lastThing = introduced.at(-1);
          set((s) => ({
            subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
              ...subject,
              name: typeof (raw as { name?: unknown }).name === "string" ? (raw as { name: string }).name : subject.name,
              acts: acts as Act[],
              thingId: lastThing && lastThing.kind === "introduce" ? lastThing.thing : null,
            })),
          }));
          return true;
        },
      };
    },
    {
      name: "up-2046",
      version: 2,
      skipHydration: true,
      partialize: (s) => ({ subjects: s.subjects, currentId: s.currentId, you: s.you }),
      migrate: (persisted) => {
        const state = persisted as { subjects?: Subject[]; currentId?: string; you?: string };
        const subjects = (state.subjects ?? []).map((subject) =>
          subject.id === "userplace" || subject.name === "UserPlace" ? structuredClone(vora) : subject,
        );
        const list = subjects.length ? subjects : [structuredClone(vora)];
        return {
          subjects: list,
          currentId: list.some((subject) => subject.id === state.currentId) ? state.currentId : list[0].id,
          you: state.you ?? "",
        };
      },
    },
  ),
);
