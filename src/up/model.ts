export type Confidence = "seen" | "supposed";

type Base = { id: string; at: number; by: string };

export type Act =
  | (Base & { kind: "introduce"; thing: string; name: string; origin: string; href: string })
  | (Base & { kind: "adjust"; thing: string; form: string })
  | (Base & { kind: "observe"; thing: string; text: string; confidence: Confidence })
  | (Base & { kind: "compare"; things: [string, string] })
  | (Base & { kind: "offer"; thing: string; text: string })
  | (Base & { kind: "adopt"; offer: string })
  | (Base & { kind: "revise"; text: string })
  | (Base & { kind: "share"; thing: string; scope: string });

export type Thing = {
  id: string;
  name: string;
  origin: string;
  href: string;
  form: string;
  previous: { form: string; at: number; by: string }[];
};

export type Subject = {
  id: string;
  name: string;
  face: number;
  thingId: string | null;
  acts: Act[];
};

export type Reading = { id: string; n: string; title: string; question: string; state: string };

const QUESTIONS: { id: string; title: string; question: string }[] = [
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

export function thingsFrom(acts: Act[]): Thing[] {
  const map = new Map<string, Thing>();
  for (const act of acts) {
    if (act.kind === "introduce") {
      map.set(act.thing, { id: act.thing, name: act.name, origin: act.origin, href: act.href, form: "", previous: [] });
    }
    if (act.kind === "adjust") {
      const thing = map.get(act.thing);
      if (!thing) continue;
      if (thing.form) thing.previous = [...thing.previous, { form: thing.form, at: act.at, by: act.by }];
      thing.form = act.form;
    }
  }
  return [...map.values()];
}

export function thingName(acts: Act[], id: string) {
  return thingsFrom(acts).find((thing) => thing.id === id)?.name ?? "a thing";
}

export function intentionOf(acts: Act[]) {
  const revises = acts.filter((act) => act.kind === "revise");
  const last = revises.at(-1);
  return { text: last?.text ?? "", previous: revises.at(-2)?.text ?? "" };
}

export function examine(acts: Act[]): Reading[] {
  const things = thingsFrom(acts);
  const observes = acts.filter((act) => act.kind === "observe");
  const offers = acts.filter((act) => act.kind === "offer");
  const adopts = acts.filter((act) => act.kind === "adopt");
  const compares = acts.filter((act) => act.kind === "compare");
  const shares = acts.filter((act) => act.kind === "share");
  const adjusts = acts.filter((act) => act.kind === "adjust");
  const revises = acts.filter((act) => act.kind === "revise");
  const people = [...new Set(acts.map((act) => act.by))];
  const seen = observes.filter((act) => act.confidence === "seen").length;
  const earlier = things.reduce((n, thing) => n + thing.previous.length, 0) + Math.max(0, revises.length - 1);
  const intention = revises.at(-1);

  const state: Record<string, string> = {
    reality: things.length
      ? `${things.map((thing) => thing.name).join(", ")} ${things.length === 1 ? "is" : "are"} here as ${things.length === 1 ? "a reference" : "references"}${things.some((thing) => thing.origin) ? `, introduced from ${things.filter((thing) => thing.origin).map((thing) => thing.origin.charAt(0).toLowerCase() + thing.origin.slice(1)).join("; ")}` : ""}. What is actually happening is not.`
      : "Nothing has been introduced. The situation being lived is not here.",
    purpose: intention
      ? `${intention.text} No change in what a person can do has been recorded.`
      : "Nothing says what is worth doing. No improvement in what a person can do has been recorded.",
    relationship: "Nothing records what this is to a person. Being able to read it is not the same as having a reason to stay with it.",
    agency: `Visible to whoever has this record. Participated: ${people.length ? people.join(", ") : "no one"}. Authority: ${adopts.length ? `${adopts.map((act) => act.by).join(", ")} took something up` : "no one has taken a change up"}. ${shares.length ? `A share names ${shares.map((act) => act.scope).join(", ")}, and nothing here enforces it.` : "No scope of access has been granted."} A consequence of acting is not recorded.`,
    system: things.length + observes.length + compares.length
      ? `${things.length} things, ${observes.length} observations, ${offers.length} offers, ${compares.length} comparisons. An observation is not a thing. The instruments are the acts.`
      : "No constituents yet. A thing, an account of it, an instrument, and a relationship are not the same, and none are here.",
    function: "You can introduce, observe, change, compare, offer, take up, revise, and share. None of that changes the material outside this place.",
    behaviour: adjusts.length
      ? "Changing a thing keeps its earlier form beside the new one. A comparison does not change either thing."
      : "Nothing has changed yet. When it does, the earlier form stays. A comparison would leave both things as they are.",
    information: observes.length
      ? `${seen} seen, ${observes.length - seen} supposed, in the order they were made. Nothing says what matters more.`
      : "Nothing has been observed. There is time order, not a hierarchy of relevance or confidence.",
    interaction: "Participate is the act, on the thing in front of you. The concerns are a reading of what that has established, not a form.",
    form: things.some((thing) => thing.href)
      ? `${things.filter((thing) => thing.href).map((thing) => thing.name).join(", ")} carried as a reference. The thing sits in the field. Its concerns sit beside one another.`
      : "No reference is carried. The place is a white field, black text, a circle, and a line.",
    sensory: "An act makes a short sound. There is nothing under the hand.",
    construction: "The record stays in this browser. You can take it out or bring one in. No one else is keeping it, and nothing is agreed about who would.",
    consequence: "No outcome has been recorded. A more complete account is not yet evidence that the situation improved.",
    evolution: earlier
      ? `${earlier} earlier ${earlier === 1 ? "form is" : "forms are"} kept. Whether this should be replaced is not known.`
      : "No earlier form exists yet. Whether this should be replaced is not known.",
  };

  return QUESTIONS.map((item, index) => ({
    ...item,
    n: String(index + 1).padStart(2, "0"),
    state: state[item.id],
  }));
}

export function actLine(act: Act, acts: Act[]) {
  const who = act.by;
  if (act.kind === "introduce") return `${who} introduced ${act.name}`;
  if (act.kind === "adjust") return `${who} changed ${thingName(acts, act.thing)}`;
  if (act.kind === "observe") return `${who} observed ${thingName(acts, act.thing)}`;
  if (act.kind === "compare") return `${who} compared ${thingName(acts, act.things[0])} and ${thingName(acts, act.things[1])}`;
  if (act.kind === "offer") return `${who} offered on ${thingName(acts, act.thing)}`;
  if (act.kind === "adopt") return `${who} took an offer up`;
  if (act.kind === "revise") return `${who} revised what this is for`;
  return `${who} shared ${thingName(acts, act.thing)} with ${act.scope}`;
}

export const vora: Subject = {
  id: "vora",
  name: "Vora",
  face: 0,
  thingId: "aegis",
  acts: [
    {
      id: "r1",
      at: 1,
      by: "Vora",
      kind: "revise",
      text: "Vora makes ownership the starting point. Its first device, Aegis, is a personal AI computer that lives in your home, designed to process personal data locally rather than in the cloud.",
    },
    {
      id: "o0",
      at: 2,
      by: "Vora",
      kind: "observe",
      thing: "aegis",
      confidence: "seen",
      text: "Jesse Posner and Erik Cason, with Nick George, approached Body Shop early in engineering. The device needed to feel at home in the spaces people live in.",
    },
    {
      id: "i1",
      at: 3,
      by: "Mike Tribby",
      kind: "introduce",
      thing: "aegis",
      name: "Aegis",
      origin: "Cover image, CHSLD CREATIVE",
      href: "/vora/aegis.jpg",
    },
    {
      id: "o1",
      at: 4,
      by: "Kebei Li",
      kind: "observe",
      thing: "aegis",
      confidence: "seen",
      text: "As soon as technology comes into the home, it becomes interior design. The design is built around a dado joint. Wood gives Aegis a familiar, domestic character, so it can sit with books, lamps, and other everyday objects.",
    },
    {
      id: "i2",
      at: 5,
      by: "Kebei Li",
      kind: "introduce",
      thing: "wip",
      name: "Vora WIP",
      origin: "Studies shown with the appearance model",
      href: "/vora/model.jpg",
    },
    {
      id: "o2",
      at: 6,
      by: "Kebei Li",
      kind: "observe",
      thing: "wip",
      confidence: "seen",
      text: "The first milestone was an appearance model built around their internal hardware, which helped them secure early-stage funding.",
    },
    {
      id: "i3",
      at: 7,
      by: "Body Shop",
      kind: "introduce",
      thing: "enclosure",
      name: "Enclosure",
      origin: "The components, the fan, and the shell",
      href: "/vora/body.jpg",
    },
    {
      id: "o3",
      at: 8,
      by: "Body Shop",
      kind: "observe",
      thing: "enclosure",
      confidence: "seen",
      text: "The top machined aluminum enclosure houses most of the components, while the supporting maple wood base houses the fan and creates a natural pedestal to support the venting and thermal requirements.",
    },
    {
      id: "i4",
      at: 9,
      by: "Kebei Li",
      kind: "introduce",
      thing: "light",
      name: "Light",
      origin: "Recessed between the metal body and the wooden base",
      href: "/vora/light.jpg",
    },
    {
      id: "o4",
      at: 10,
      by: "Kebei Li",
      kind: "observe",
      thing: "light",
      confidence: "seen",
      text: "Light gives Aegis a way to communicate and a sense of presence. The hearth suggested a soft glow that signals activity. It sits recessed, a quiet warm presence in the room.",
    },
    {
      id: "o5",
      at: 11,
      by: "Body Shop",
      kind: "observe",
      thing: "aegis",
      confidence: "seen",
      text: "Engineering: Nick George. Industrial design: Body Shop, Kebei Li. CGI: Body Shop. Cover image: Mike Tribby, CHSLD CREATIVE.",
    },
  ],
};

