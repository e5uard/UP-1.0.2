import { useEffect, useState } from "react";
import { Clock, Ellipsis, Plus } from "lucide-react";
import { feel } from "./feel";
import { useSit } from "./store";
import type { Item, Section } from "./types";

function day(at: number) {
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function Field({
  value,
  onSave,
  rows = 3,
  className,
  placeholder,
}: {
  value: string;
  onSave: (next: string) => void;
  rows?: number;
  className: string;
  placeholder?: string;
}) {
  return (
    <textarea
      defaultValue={value}
      rows={rows}
      placeholder={placeholder}
      onBlur={(e) => {
        if (e.currentTarget.value !== value) {
          onSave(e.currentTarget.value);
          feel("keep");
        }
      }}
      className={className}
    />
  );
}

function You({ onEnter }: { onEnter: () => void }) {
  const you = useSit((s) => s.you);
  const setYou = useSit((s) => s.setYou);
  const name = useSit((s) => s.situation.name);
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-6 pt-24 text-black">
      <img src="/you.png" alt="" className="h-28 w-auto" />
      <input
        value={you}
        onChange={(e) => setYou(e.target.value)}
        placeholder="Your name"
        aria-label="Your name"
        className="mt-6 w-full bg-transparent text-center text-xl outline-none placeholder:text-black/25"
      />
      <p className="mt-10 self-start text-xs text-black/40">Connected</p>
      <button type="button" onClick={onEnter} className="mt-2 h-11 w-full rounded-full text-left text-sm ring-1 ring-black/10 px-4">
        {name}
      </button>
    </div>
  );
}

function Sections({ sections }: { sections: Section[] }) {
  const editSection = useSit((s) => s.editSection);
  const addLink = useSit((s) => s.addLink);
  const removeLink = useSit((s) => s.removeLink);
  const [draft, setDraft] = useState<Record<string, string>>({});
  return (
    <div className="flex max-w-xl flex-col gap-8 py-6">
      {sections.map((section) => (
        <section key={section.id}>
          <h3 className="text-xs text-black/40">{section.label}</h3>
          <Field
            value={section.body}
            onSave={(body) => editSection(section.id, body)}
            rows={Math.max(2, Math.ceil(section.body.length / 72))}
            className="mt-1 w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-black/25"
          />
          <ul className="mt-2 flex flex-col gap-1">
            {section.links.map((link) => (
              <li key={link.id} className="flex items-center gap-3 text-sm">
                <a href={link.href} target="_blank" rel="noreferrer" className="underline decoration-black/20 underline-offset-4">
                  {link.label}
                </a>
                <button type="button" onClick={() => removeLink(section.id, link.id)} className="text-xs text-black/35">
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <form
            className="mt-1"
            onSubmit={(e) => {
              e.preventDefault();
              addLink(section.id, draft[section.id] ?? "");
              setDraft((d) => ({ ...d, [section.id]: "" }));
              feel("mark");
            }}
          >
            <input
              value={draft[section.id] ?? ""}
              onChange={(e) => setDraft((d) => ({ ...d, [section.id]: e.target.value }))}
              placeholder="Link the work"
              aria-label={`Link the work for ${section.label}`}
              className="h-8 w-full bg-transparent text-sm outline-none placeholder:text-black/25"
            />
          </form>
        </section>
      ))}
    </div>
  );
}

function Items({ items }: { items: Item[] }) {
  const editItem = useSit((s) => s.editItem);
  const removeItem = useSit((s) => s.removeItem);
  const addItem = useSit((s) => s.addItem);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [href, setHref] = useState("");
  return (
    <div className="flex max-w-xl flex-col gap-8 py-6">
      {items.map((item) => (
        <article key={item.id}>
          <Field
            value={item.title}
            onSave={(next) => editItem(item.id, { title: next })}
            rows={1}
            className="w-full resize-none bg-transparent text-sm outline-none"
          />
          <Field
            value={item.body}
            onSave={(next) => editItem(item.id, { body: next })}
            rows={3}
            className="mt-1 w-full resize-none bg-transparent text-sm leading-relaxed text-black/80 outline-none"
          />
          <div className="mt-2 flex items-center gap-3">
            <input
              defaultValue={item.href}
              key={item.href}
              onBlur={(e) => editItem(item.id, { href: e.target.value.trim() })}
              placeholder="Where the work is"
              aria-label={`Where ${item.title} is`}
              className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-black/25"
            />
            {item.href ? (
              <a href={item.href} target="_blank" rel="noreferrer" className="text-sm underline decoration-black/20 underline-offset-4">
                Open
              </a>
            ) : null}
            <button
              type="button"
              onClick={() => {
                removeItem(item.id);
                feel("keep");
              }}
              className="text-xs text-black/35"
            >
              Remove
            </button>
          </div>
        </article>
      ))}
      <form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          addItem(title, body, href);
          setTitle("");
          setBody("");
          setHref("");
          feel("depth");
        }}
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Another one, at this scale"
          aria-label="Title"
          className="h-9 rounded-full bg-fill px-3 text-sm outline-none placeholder:text-black/30"
        />
        {title.trim() ? (
          <>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={2}
              placeholder="The short account"
              className="rounded-2xl bg-fill px-3 py-2 text-sm outline-none placeholder:text-black/30"
            />
            <input
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="Link, if the work is somewhere else"
              className="h-9 rounded-full bg-fill px-3 text-sm outline-none placeholder:text-black/30"
            />
            <button type="submit" className="h-9 w-fit rounded-full bg-black px-4 text-sm text-white">
              Add
            </button>
          </>
        ) : null}
      </form>
    </div>
  );
}

export function Room() {
  const situation = useSit((s) => s.situation);
  const setName = useSit((s) => s.setName);
  const addPerson = useSit((s) => s.addPerson);
  const removePerson = useSit((s) => s.removePerson);
  const setScale = useSit((s) => s.setScale);
  const addScale = useSit((s) => s.addScale);
  const removeScale = useSit((s) => s.removeScale);
  const [home, setHome] = useState(false);
  const [panel, setPanel] = useState<"people" | "history" | null>(null);
  const [person, setPerson] = useState("");
  const [scaleName, setScaleName] = useState("");

  const scale = situation.scales.find((item) => item.id === situation.scaleId) ?? situation.scales[0];

  useEffect(() => {
    void useSit.persist.rehydrate();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (home) return <You onEnter={() => setHome(false)} />;

  return (
    <div className="min-h-dvh bg-white px-3 py-4 text-black sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-5xl rounded-[28px] px-4 py-6 ring-1 ring-black/10 sm:px-8">
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              setHome(true);
              feel("depth");
            }}
            className="absolute left-0"
            aria-label="You"
          >
            <img src="/you.png" alt="" className="h-10 w-auto" />
          </button>
          <button type="button" onClick={() => setPanel(panel === "people" ? null : "people")} className="inline-flex h-10 items-center gap-2 rounded-full bg-fill pr-3 pl-4 text-sm">
            {situation.name}
            <Ellipsis className="size-4 text-black/40" />
          </button>
          {panel === "people" ? (
            <div className="absolute top-12 z-30 w-80 rounded-3xl bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
              <label className="flex h-11 items-center gap-3 text-sm">
                <span className="text-black/40">Name</span>
                <input value={situation.name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
              </label>
              <p className="mt-3 text-xs text-black/40">Who is involved</p>
              <ul className="mt-1">
                {situation.people.length === 0 ? <li className="py-1 text-sm text-black/40">No one named yet.</li> : null}
                {situation.people.map((name) => (
                  <li key={name} className="flex h-10 items-center justify-between text-sm">
                    {name}
                    <button type="button" onClick={() => removePerson(name)} className="text-xs text-black/35">
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <form
                className="mt-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  addPerson(person);
                  setPerson("");
                }}
              >
                <input
                  value={person}
                  onChange={(e) => setPerson(e.target.value)}
                  placeholder="Add someone"
                  aria-label="Add someone"
                  className="h-11 w-full rounded-full bg-fill px-4 text-sm outline-none placeholder:text-black/30"
                />
              </form>
            </div>
          ) : null}
        </div>
        {situation.people.length > 0 ? <p className="mt-3 text-center text-xs text-black/40">{situation.people.join(", ")}</p> : null}

        <div className="mt-10">
          {situation.scales.map((item, index) => {
            const on = item.id === scale.id;
            return (
              <div key={item.id} className="flex gap-4">
                <div className="flex w-6 shrink-0 flex-col items-center">
                  <span className={on ? "flex h-9 items-center text-sm text-black/50" : "flex h-9 items-center text-sm text-black/25"}>{index + 1}</span>
                  <span className={on ? "spine-on" : "spine-off"} />
                </div>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      setScale(item.id);
                      feel("depth");
                    }}
                    aria-current={on ? "true" : undefined}
                    className={
                      on
                        ? "inline-flex h-9 items-center rounded-full px-3 text-sm ring-1 ring-black/15"
                        : "inline-flex h-9 items-center rounded-full px-3 text-sm text-black/30 ring-1 ring-black/10"
                    }
                  >
                    {item.title}
                  </button>
                  {on && item.sections ? <Sections sections={item.sections} /> : null}
                  {on && item.items ? <Items items={item.items} /> : null}
                  {on && item.items ? (
                    <button type="button" onClick={() => removeScale(item.id)} className="mb-4 text-xs text-black/30">
                      Remove this scale
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
          <form
            className="flex items-center gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              addScale(scaleName);
              setScaleName("");
              feel("depth");
            }}
          >
            <span className="flex h-9 w-6 shrink-0 items-center justify-center text-black/35">
              <Plus className="size-4" strokeWidth={1.75} />
            </span>
            <input
              value={scaleName}
              onChange={(e) => setScaleName(e.target.value)}
              placeholder="Another scale"
              aria-label="Another scale"
              className="h-9 max-w-xs rounded-full bg-fill px-3 text-sm outline-none placeholder:text-black/30"
            />
          </form>
        </div>

        <footer className="mt-8 flex justify-end">
          <div className="relative">
            <button type="button" onClick={() => setPanel(panel === "history" ? null : "history")} className="inline-flex h-9 items-center gap-2 rounded-full bg-fill px-3 text-sm text-black/60">
              <Clock className="size-4" strokeWidth={1.75} />
              History
            </button>
            {panel === "history" ? (
              <div className="absolute right-0 bottom-12 z-30 w-80 rounded-3xl bg-white p-3 shadow-[0_12px_40px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                <p className="px-1 pb-2 text-xs text-black/40">What changed</p>
                <ul>
                  {situation.changes.map((change) => (
                    <li key={change.id} className="border-t border-black/5 py-2">
                      <p className="text-sm">
                        <span className="text-black/40">{day(change.at)} </span>
                        {change.what}
                      </p>
                      {change.before ? <p className="mt-1 text-xs leading-relaxed text-black/45">{change.before}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </footer>
      </div>
    </div>
  );
}
