import type { Situation } from "./types";

const at = (iso: string) => new Date(iso).getTime();

export const seed: Situation = {
  name: "UserPlace",
  people: [],
  scaleId: "situation",
  changes: [
    {
      id: "c1",
      at: at("2026-12-18T09:00:00"),
      what: "Learned",
      before: "Notes on the photograph were being treated as the whole record.",
    },
  ],
  scales: [
    {
      id: "situation",
      title: "Situation",
      sections: [
        {
          id: "intention",
          label: "Intention",
          body: "Keep the living situation with the work. A person should be able to see what is being tried, why it still matters, what is believed, what was learned, what is open, and who can change it.",
          links: [],
        },
        {
          id: "understanding",
          label: "Current understanding",
          body: "People leave a place that feels like a tool to maintain. They return if the situation stops leaking. Reality and the people in it remain the source of truth. This place only holds what they put here.",
          links: [],
        },
        {
          id: "learned",
          label: "Learned",
          body: "Marking a photograph is a way to read one object. It is not the range of the work. The work happens in the world, in conversation, in a prototype. What belongs here is the short account, still tied to that work.",
          links: [],
        },
        {
          id: "form",
          label: "Current form",
          body: "One situation, in plain language. Scales along a line when the work is happening at more than one depth. At each scale, the account is compressed. The thing it refers to stays one step away.",
          links: [],
        },
        {
          id: "open",
          label: "Open questions",
          body: "How a person moves between scales so the next step stays possible, without this place telling them what the next step is.",
          links: [],
        },
        {
          id: "authority",
          label: "Authority",
          body: "Anyone involved can revise a section. The earlier wording stays in the history. No further permission is required to change what you can see.",
          links: [],
        },
      ],
    },
    {
      id: "exploration",
      title: "Exploration",
      items: [
        {
          id: "book",
          title: "Book computer",
          body: "The photograph was marked so a note could sit on the object. Useful as a reading of one thing. Too small to be the situation.",
          href: "/room/book-computer.jpg",
        },
        {
          id: "account",
          title: "The account had nowhere to stay",
          body: "Intention, understanding, and authority were being rebuilt in conversation, because they were not kept with the work.",
          href: "",
        },
      ],
    },
  ],
};

export const fresh = (): Situation => structuredClone(seed);
