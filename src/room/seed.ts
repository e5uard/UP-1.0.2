import type { Depth, Situation } from "./types";

const at = (iso: string) => new Date(iso).getTime();

export const catalogue: Omit<Depth, "body" | "links" | "items">[] = [
  { id: "reality", title: "Reality", question: "What actually exists and happens?" },
  { id: "purpose", title: "Purpose", question: "What is worth changing or sustaining?" },
  { id: "relationship", title: "Relationship", question: "What should this mean to someone?" },
  { id: "agency", title: "Agency", question: "Who can influence what happens?" },
  { id: "system", title: "System", question: "What constituents and relationships make it possible?" },
  { id: "function", title: "Function", question: "What capabilities does it provide?" },
  { id: "behaviour", title: "Behaviour", question: "How does it respond and change?" },
  { id: "information", title: "Information", question: "How does someone understand it?" },
  { id: "interaction", title: "Interaction", question: "How does someone operate it?" },
  { id: "form", title: "Form", question: "How is it physically or spatially composed?" },
  { id: "sensory", title: "Sensory", question: "How does it feel to encounter and inhabit?" },
  { id: "construction", title: "Construction", question: "How is it made, maintained and sustained?" },
  { id: "consequence", title: "Consequence", question: "What happens because it exists?" },
  { id: "evolution", title: "Evolution", question: "How can it learn, adapt or be replaced?" },
];

const account: Record<string, string> = {
  reality: "The situation is still rebuilt in conversation, because it is not kept with the work. What exists here is this account, in this browser.",
  purpose: "Keep the living situation with the work, so intention, understanding, evidence and authority stop leaking.",
  relationship: "A person should be able to see what is being tried, and what it asks of them, without needing a meeting to reconstruct it.",
  agency: "Anyone involved can revise what they can see. Earlier wording stays. This place does not decide.",
  system: "One situation. Fourteen depths of the same situation. The people in it. Connections to other situations. The work itself stays where it was done.",
  function: "Hold the account. Move between depths. Connect a depth to where the work is. Revise it. Stand in an earlier version and read the words.",
  behaviour: "Opening a depth shows that concern, not a recommendation. Changing it records who, which depth, and the words it replaced. It does not name a next step.",
  information: "The account is plain language at the depth you are in. A version shows those words, not a note that something changed.",
  interaction: "Press a depth to be in it. Press the account to revise, connect, or remove. The bottom bar is the version you are standing in.",
  form: "A white field. Black text. A circle for you and for each situation. A line that runs through the depth you are in, and leaves the others off.",
  sensory: "Quiet. A short sound when you open, keep, or connect. The panel rises. Nothing else asks to be noticed.",
  construction: "One local page. It is not yet something a group can maintain once the person who holds this browser is gone.",
  consequence: "If this is the only record, the situation still leaks the moment someone is not here. What changes is whether the account can be read without being rebuilt.",
  evolution: "The depths were names, then two jobs, now the fourteen concerns. What is still open is the work living somewhere this account stays answerable to.",
};

function depth(id: string, items: Depth["items"] = []): Depth {
  const meta = catalogue.find((item) => item.id === id)!;
  return { ...meta, body: account[id] ?? "", links: [], items };
}

export const seed: Situation = {
  id: "userplace",
  name: "UserPlace",
  face: 0,
  people: [],
  depthId: "reality",
  versions: [
    {
      n: 1,
      at: at("2026-12-18T09:00:00"),
      by: "You",
      what: "Information",
      held: { ...account, information: "Notes on the photograph were being treated as the whole record." },
    },
  ],
  depths: catalogue.map((item) =>
    depth(
      item.id,
      item.id === "form"
        ? [
            {
              id: "book",
              title: "Book computer",
              body: "The photograph was marked so a note could sit on the object. A reading of one thing. Not the situation.",
              href: "/room/book-computer.jpg",
            },
          ]
        : [],
    ),
  ),
};

export function emptyDepths(): Depth[] {
  return catalogue.map((item) => ({ ...item, body: "", links: [], items: [] }));
}
