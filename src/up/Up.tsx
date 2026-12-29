import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { actLine, examine, intentionOf, thingsFrom, type Act, type Confidence, type Subject, type Thing } from "./model";
import { getFile, originOf, putFile } from "./files";
import { play, arm } from "./sound";
import { useUp } from "./store";

function stamp(at: number) {
  if (at < 1e11) return "as published";
  const date = new Date(at);
  const month = date.toLocaleDateString("en-US", { month: "short" }).toLowerCase();
  return `${month} ${date.getDate()}. ${date.getFullYear()}`;
}

function Face({ face, name, className }: { face: number; name: string; className?: string }) {
  const letter = (name.trim()[0] || "·").toUpperCase();
  const turn = [0, 90, 180, 270, 45, 135][face % 6];
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10 ${className ?? "size-8"}`} aria-hidden>
      <span className="absolute inset-0" style={{ background: "conic-gradient(#000 0 180deg, #fff 180deg 360deg)", transform: `rotate(${turn}deg)` }} />
      <span className="relative text-xs font-medium text-white mix-blend-difference">{letter}</span>
    </span>
  );
}

function YouMark({ className }: { className?: string }) {
  return <img src="/you.png" alt="" className={`rounded-full object-cover object-[center_18%] ring-1 ring-black/10 ${className ?? "size-8"}`} />;
}

function imageOf(href: string) {
  return /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(href);
}

function Dot({ on }: { on?: boolean }) {
  return <span className={on ? "size-2 shrink-0 rounded-full bg-black" : "size-2 shrink-0 rounded-full ring-1 ring-black/30"} />;
}

function Pill({ on, children, className, ...props }: { on?: boolean; children: ReactNode; className?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...props} className={`inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm ${on ? "text-black" : "text-black/45"} ${className ?? ""}`}>
      {children}
    </button>
  );
}

function Home({ onEnter }: { onEnter: () => void }) {
  const you = useUp((s) => s.you);
  const setYou = useUp((s) => s.setYou);
  const subjects = useUp((s) => s.subjects);
  const openSubject = useUp((s) => s.openSubject);
  const createSubject = useUp((s) => s.createSubject);
  const [name, setName] = useState("");
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-16">
      <YouMark className="size-16" />
      <p className="mt-4 text-xs text-quiet">UP-2046</p>
      <input value={you} onChange={(e) => setYou(e.target.value)} placeholder="Your name" aria-label="Your name" className="mt-2 bg-transparent text-xl outline-none placeholder:text-black/25" />
      <ul className="mt-8 grid gap-2">
        {subjects.map((subject) => (
          <li key={subject.id}>
            <button
              type="button"
              onClick={() => {
                openSubject(subject.id);
                play("read");
                onEnter();
              }}
              className="flex h-12 w-full items-center gap-3 rounded-full bg-white px-2 text-left text-sm"
            >
              <Face face={subject.face} name={subject.name} />
              {subject.name}
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-3"
        onSubmit={(e) => {
          e.preventDefault();
          createSubject(name);
          if (!name.trim()) return;
          setName("");
          play("act");
          onEnter();
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="A situation" aria-label="A situation" className="h-11 w-full rounded-full bg-white px-4 text-sm outline-none placeholder:text-black/30" />
      </form>
    </div>
  );
}

function Sheet({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center" onMouseDown={onClose}>
      <div className="absolute inset-0 bg-black/15" />
      <div className="rise relative m-3 w-full max-w-md rounded-3xl bg-white p-4" onMouseDown={(e) => e.stopPropagation()}>
        <p className="text-xs text-quiet">{title}</p>
        {children}
      </div>
    </div>
  );
}

export function Up() {
  const subjects = useUp((s) => s.subjects);
  const currentId = useUp((s) => s.currentId);
  const setName = useUp((s) => s.setName);
  const setFace = useUp((s) => s.setFace);
  const selectThing = useUp((s) => s.selectThing);
  const introduce = useUp((s) => s.introduce);
  const adjust = useUp((s) => s.adjust);
  const observe = useUp((s) => s.observe);
  const compare = useUp((s) => s.compare);
  const offer = useUp((s) => s.offer);
  const adopt = useUp((s) => s.adopt);
  const revise = useUp((s) => s.revise);
  const share = useUp((s) => s.share);
  const bring = useUp((s) => s.bring);

  const [home, setHome] = useState(false);
  const [menu, setMenu] = useState(false);
  const [depth, setDepth] = useState("reality");
  const [trace, setTrace] = useState(false);
  const [openAct, setOpenAct] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"compare" | "participate" | null>(null);
  const [tool, setTool] = useState<"adjust" | "offer" | "share" | null>(null);
  const [draft, setDraft] = useState("");
  const [seen, setSeen] = useState<Confidence>("seen");
  const [note, setNote] = useState("");
  const [over, setOver] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const pick = useRef<HTMLInputElement>(null);

  const subject = subjects.find((item) => item.id === currentId) ?? subjects[0];

  useEffect(() => {
    void useUp.persist.rehydrate();
    const onPointer = () => arm();
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      const files = [...(event.clipboardData?.files ?? [])];
      if (!files.length) return;
      event.preventDefault();
      void keep(files);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("paste", onPaste);
    };
  }, []);

  if (!subject) return null;
  if (home) return <Home onEnter={() => setHome(false)} />;

  const things = thingsFrom(subject.acts);
  const thing = things.find((item) => item.id === subject.thingId) ?? things[0] ?? null;
  const intent = intentionOf(subject.acts);
  const readings = examine(subject.acts);
  const at = Math.max(0, readings.findIndex((item) => item.id === depth));
  const current = readings[at];
  const prev = readings[at - 1];
  const next = readings[at + 1];
  const people = [...new Set(subject.acts.map((act) => act.by))];
  const last = subject.acts.at(-1);

  function take(run: () => void, kind: "act" | "take" = "act") {
    run();
    setDraft("");
    setNote("");
    setTool(null);
    setSheet(null);
    play(kind);
  }

  async function keep(list: FileList | File[]) {
    for (const item of [...list]) {
      const id = crypto.randomUUID().slice(0, 8);
      await putFile(id, item);
      introduce(item.name || "Pasted", originOf(item), `file:${id}`, id);
      play("act");
    }
    setSheet(null);
  }

  function download() {
    const blob = new Blob([JSON.stringify({ name: subject.name, face: subject.face, acts: subject.acts }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${subject.name || "record"}.json`;
    link.click();
    URL.revokeObjectURL(url);
    play("act");
  }

  function move(id: string) {
    setDepth(id);
    play("read");
  }

  return (
    <div
      className="min-h-dvh bg-page pb-24"
      onDragOver={(event) => {
        if (![...event.dataTransfer.types].includes("Files")) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (event.dataTransfer.files.length) void keep(event.dataTransfer.files);
      }}
    >
      <header className="relative flex items-center gap-2 px-4 pt-4">
        <div className="inline-flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3 text-sm">
          <button type="button" onClick={() => { setHome(true); play("read"); }} aria-label="You">
            <YouMark />
          </button>
          <span className="text-black/25">/</span>
          <button type="button" onClick={() => setMenu((v) => !v)} className="truncate">
            {subject.name}
          </button>
          {thing ? (
            <>
              <span className="text-black/25">/</span>
              <span className="truncate text-black/45">{thing.name}</span>
            </>
          ) : null}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <span className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm tabular-nums">
            {current.n} / 14
            <Dot on />
          </span>
          <button type="button" onClick={() => setTrace((v) => !v)} className="inline-flex h-10 items-center rounded-full bg-white px-3 text-sm text-black/70">
            {last ? stamp(last.at) : "no record"}
          </button>
        </div>
        {menu ? (
          <div className="rise absolute top-16 left-4 z-30 w-72 rounded-3xl bg-white p-4">
            <label className="flex h-11 items-center gap-3 text-sm">
              <span className="text-quiet">Name</span>
              <input value={subject.name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
            </label>
            <div className="mt-3 flex gap-2">
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" aria-label={`Face ${n + 1}`} onClick={() => { setFace(n); play("act"); }}>
                  <Face face={n} name={subject.name} />
                </button>
              ))}
            </div>
            <button type="button" onClick={download} className="mt-4 h-11 w-full rounded-full bg-page text-sm">
              Take the record
            </button>
            <button type="button" onClick={() => file.current?.click()} className="mt-2 h-11 w-full text-sm text-black/50">
              Bring a record in
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const picked = e.target.files?.[0];
                if (!picked) return;
                void picked.text().then((text) => {
                  try {
                    if (bring(JSON.parse(text))) play("take");
                  } catch {
                    /* not a record */
                  }
                });
                e.target.value = "";
              }}
            />
          </div>
        ) : null}
      </header>

      {trace ? (
        <ul className="mx-4 mt-3 max-h-[40dvh] overflow-y-auto rounded-3xl bg-white px-4">
          {[...subject.acts].reverse().map((act) => (
            <li key={act.id} className="border-b border-black/5 last:border-0">
              <button type="button" onClick={() => setOpenAct(openAct === act.id ? null : act.id)} className="w-full py-3 text-left">
                <span className="text-xs text-quiet">{stamp(act.at)} · {act.by}</span>
                <span className="mt-1 block text-sm">{actLine(act, subject.acts)}</span>
                {openAct === act.id ? <ActBody act={act} acts={subject.acts} /> : null}
              </button>
            </li>
          ))}
          {subject.acts.length === 0 ? <li className="py-4 text-sm text-quiet">Nothing has happened.</li> : null}
        </ul>
      ) : null}

      <div className="grid items-start gap-8 px-4 pt-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <section className="min-w-0">
          <div className="flex gap-2 overflow-x-auto">
            {things.map((item) => (
              <Pill key={item.id} on={item.id === thing?.id} className="shrink-0" onClick={() => { selectThing(item.id); play("read"); }}>
                <Dot on={item.id === thing?.id} />
                {item.name}
              </Pill>
            ))}
            <Pill onClick={() => pick.current?.click()} className="shrink-0" aria-label="From this computer">
              +
            </Pill>
            <input
              ref={pick}
              type="file"
              multiple
              className="hidden"
              onChange={(event) => {
                if (event.target.files?.length) void keep(event.target.files);
                event.target.value = "";
              }}
            />
          </div>
          {thing ? (
            <ThingView subject={subject} thing={thing} things={things} onAdopt={(id) => take(() => adopt(id), "take")} onCompare={() => setSheet("compare")} />
          ) : (
            <button type="button" onClick={() => pick.current?.click()} className="mt-6 block w-full rounded-[28px] bg-white px-4 py-16 text-left text-sm text-black/40">
              Drop a file, or take one from this computer.
            </button>
          )}
        </section>
        <aside className="grid gap-6">
          <div>
            <p className="text-xs text-quiet">place</p>
            <p className="mt-2 text-sm">{subject.name}</p>
          </div>
          <div>
            <p className="text-xs text-quiet">scope</p>
            <Intention text={intent.text} previous={intent.previous} onRevise={(text) => take(() => revise(text))} />
          </div>
          <div>
            <p className="text-xs text-quiet">members</p>
            <ul className="mt-2 grid gap-2">
              {people.length === 0 ? <li className="text-sm text-black/40">No one has acted.</li> : null}
              {people.map((name) => (
                <li key={name} className="flex h-10 items-center gap-2 text-sm">
                  <Face face={name.length} name={name} className="size-7" />
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <section className="px-4 pt-8">
        {readings.map((item) => {
          const on = item.id === depth;
          return (
            <div key={item.id} className="flex gap-4">
              <div className="flex w-8 shrink-0 flex-col items-center">
                <span className={`flex h-9 items-center text-sm tabular-nums ${on ? "text-black/50" : "text-black/25"}`}>{item.n}</span>
                <span className={on ? "spine-on" : "spine-off"} />
              </div>
              <div className="min-w-0 flex-1 pb-1">
                <button
                  type="button"
                  onClick={() => move(item.id)}
                  className={on ? "inline-flex h-9 items-center rounded-full bg-white px-3 text-sm ring-1 ring-black/10" : "inline-flex h-9 items-center rounded-full px-3 text-sm text-black/30"}
                >
                  {item.title}
                </button>
                {on ? (
                  <div className="rise max-w-3xl py-4">
                    <p className="text-xs text-quiet">{item.question}</p>
                    <p className="mt-2 text-sm leading-relaxed">{item.state}</p>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </section>

      <footer className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 pb-4">
        <Pill on={!!prev} disabled={!prev} onClick={() => prev && move(prev.id)} className="min-w-0 max-w-[34%] disabled:text-black/20">
          <span className="truncate">{prev ? prev.title : "—"}</span>
        </Pill>
        <button type="button" onClick={() => { setSheet("participate"); setTool(null); play("read"); }} className="h-11 rounded-full bg-white px-5 text-sm">
          participate
        </button>
        <Pill on={!!next} disabled={!next} onClick={() => next && move(next.id)} className="min-w-0 max-w-[34%] disabled:text-black/20">
          <span className="truncate">{next ? next.title : "—"}</span>
        </Pill>
      </footer>

      {over ? <div className="pointer-events-none fixed inset-0 z-30 bg-white/70" /> : null}

      {sheet === "participate" && thing ? (
        <Sheet title={thing.name} onClose={() => setSheet(null)}>
          <form
            className="mt-3"
            onSubmit={(e) => {
              e.preventDefault();
              take(() => observe(thing.id, note, seen));
            }}
          >
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you saw" aria-label="What you saw" className="h-11 w-full rounded-full bg-page px-4 text-sm outline-none" />
            <div className="mt-2 flex gap-2">
              <Pill on={seen === "seen"} onClick={() => setSeen("seen")}>Seen</Pill>
              <Pill on={seen === "supposed"} onClick={() => setSeen("supposed")}>Supposed</Pill>
            </div>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill on={tool === "adjust"} onClick={() => { setTool("adjust"); setDraft(thing.form); }}>Change</Pill>
            <Pill on={tool === "offer"} onClick={() => setTool("offer")}>Offer</Pill>
            <Pill on={tool === "share"} onClick={() => setTool("share")}>Share</Pill>
            <Pill disabled={things.length < 2} onClick={() => setSheet("compare")}>Compare</Pill>
          </div>
          {tool ? (
            <form
              className="mt-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (tool === "adjust") take(() => adjust(thing.id, draft));
                if (tool === "offer") take(() => offer(thing.id, draft));
                if (tool === "share") take(() => share(thing.id, draft));
              }}
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={tool === "adjust" ? "What it is now" : tool === "offer" ? "What you offer" : "Who can have this"}
                aria-label={tool}
                className="h-11 w-full rounded-full bg-page px-4 text-sm outline-none"
              />
            </form>
          ) : null}
        </Sheet>
      ) : null}

      {sheet === "participate" && !thing ? (
        <Sheet title="Participate" onClose={() => setSheet(null)}>
          <button type="button" onClick={() => pick.current?.click()} className="mt-4 h-11 w-full rounded-full bg-black text-sm text-white">
            From this computer
          </button>
        </Sheet>
      ) : null}

      {sheet === "compare" && thing ? (
        <Sheet title="Compare with" onClose={() => setSheet(null)}>
          <ul className="mt-2">
            {things.filter((item) => item.id !== thing.id).map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => take(() => compare(thing.id, item.id))} className="flex h-12 w-full items-center gap-3 text-left text-sm">
                  <Dot />
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      ) : null}
    </div>
  );
}

function Intention({ text, previous, onRevise }: { text: string; previous: string; onRevise: (text: string) => void }) {
  const [value, setValue] = useState(text);
  useEffect(() => setValue(text), [text]);
  return (
    <div className="mt-2">
      <textarea
        value={value}
        rows={3}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => { if (value.trim() && value.trim() !== text) onRevise(value); }}
        placeholder="What this is for"
        aria-label="What this is for"
        className="w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-black/25"
      />
      {previous ? <p className="text-sm text-black/30 line-through">{previous}</p> : null}
    </div>
  );
}

function Held({ id, name }: { id: string; name: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [type, setType] = useState("");
  const [text, setText] = useState("");
  useEffect(() => {
    let revoke = "";
    let alive = true;
    void getFile(id).then(async (blob) => {
      if (!alive || !blob) return;
      revoke = URL.createObjectURL(blob);
      setUrl(revoke);
      setType(blob.type);
      if (blob.type.startsWith("text/") || blob.type === "application/json") setText((await blob.text()).slice(0, 4000));
    });
    return () => {
      alive = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [id]);
  if (!url) return <p className="rounded-[28px] bg-white px-4 py-8 text-sm text-quiet">{name}</p>;
  if (type.startsWith("image/")) {
    return (
      <div className="overflow-hidden rounded-[28px] bg-white">
        <img src={url} alt={name} className="max-h-80 w-full object-contain" />
      </div>
    );
  }
  if (type.startsWith("video/")) return <video src={url} controls className="max-h-80 w-full rounded-[28px]" />;
  if (type.startsWith("audio/")) return <audio src={url} controls className="w-full" />;
  if (type === "application/pdf") return <iframe title={name} src={url} className="h-96 w-full rounded-[28px] bg-white" />;
  if (text) return <pre className="max-h-80 overflow-auto rounded-[28px] bg-white p-4 text-sm whitespace-pre-wrap">{text}</pre>;
  return (
    <a href={url} download={name} className="inline-flex h-11 items-center rounded-full bg-white px-4 text-sm">
      {name}
    </a>
  );
}

function ThingView({ subject, thing, things, onAdopt, onCompare }: { subject: Subject; thing: Thing; things: Thing[]; onAdopt: (id: string) => void; onCompare: () => void }) {
  const observes = subject.acts.filter((act) => act.kind === "observe" && act.thing === thing.id);
  const offers = subject.acts.filter((act) => act.kind === "offer" && act.thing === thing.id);
  const shares = subject.acts.filter((act) => act.kind === "share" && act.thing === thing.id);
  const other = subject.acts.filter((act) => act.kind === "compare" && act.things.includes(thing.id)).at(-1);
  const otherId = other && other.kind === "compare" ? other.things.find((id) => id !== thing.id) : undefined;
  const otherName = things.find((item) => item.id === otherId)?.name;
  const was = thing.previous.at(-1);
  return (
    <div className="mt-3">
      {thing.href.startsWith("file:") ? <Held id={thing.href.slice(5)} name={thing.name} /> : null}
      {imageOf(thing.href) ? (
        <div className="overflow-hidden rounded-[28px] bg-white">
          <img src={thing.href} alt={thing.name} className="max-h-80 w-full object-contain" />
        </div>
      ) : null}
      <p className="mt-3 text-sm text-black/45">{thing.origin || "Origin not recorded"}</p>
      {thing.form ? <p className="mt-3 text-sm leading-relaxed">{thing.form}</p> : null}
      {was ? <p className="mt-1 text-sm text-black/30">was {was.form}</p> : null}
      <ul className="mt-4 grid gap-4">
        {observes.map((act) =>
          act.kind === "observe" ? (
            <li key={act.id} className={act.confidence === "supposed" ? "text-sm leading-relaxed text-black/40" : "text-sm leading-relaxed"}>
              {act.text}
              <span className="mt-1 block text-xs text-quiet">{act.by} · {act.confidence}</span>
            </li>
          ) : null,
        )}
        {offers.map((act) => {
          if (act.kind !== "offer") return null;
          const taken = subject.acts.find((item) => item.kind === "adopt" && item.offer === act.id);
          return (
            <li key={act.id} className="text-sm leading-relaxed">
              {act.text}
              {taken && taken.kind === "adopt" ? (
                <span className="mt-1 block text-xs text-quiet">Taken up · {taken.by}</span>
              ) : (
                <button type="button" onClick={() => onAdopt(act.id)} className="mt-2 inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm">
                  <Dot on />
                  Take this up
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {otherName ? (
        <button type="button" onClick={onCompare} className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm text-black/60">
          <Dot />
          or {otherName}
        </button>
      ) : null}
      {shares.length ? <p className="mt-3 text-xs text-quiet">Shared with {shares.map((act) => (act.kind === "share" ? act.scope : "")).filter(Boolean).join(", ")}. Not enforced.</p> : null}
    </div>
  );
}

function ActBody({ act, acts }: { act: Act; acts: Act[] }) {
  if (act.kind === "adjust") {
    const thing = thingsFrom(acts).find((item) => item.id === act.thing);
    const prior = thing?.previous.find((item) => item.at === act.at)?.form;
    return <span className="mt-1 block text-sm text-black/50">{prior ? `was ${prior}. ` : ""}Now {act.form}</span>;
  }
  if (act.kind === "observe" || act.kind === "offer" || act.kind === "revise") return <span className="mt-1 block text-sm text-black/50">{act.text}</span>;
  if (act.kind === "introduce") return <span className="mt-1 block text-sm text-black/50">{act.origin || "Origin not recorded"}</span>;
  if (act.kind === "share") return <span className="mt-1 block text-sm text-black/50">Scope named: {act.scope}. Not enforced.</span>;
  return null;
}
