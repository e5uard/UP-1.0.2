import { useEffect, useState } from "react";
import { Ellipsis } from "lucide-react";
import { arm, feel } from "./feel";
import { useSit } from "./store";
import type { Depth, Situation } from "./types";

type Target = { kind: "depth"; id: string } | { kind: "item"; id: string } | { kind: "new-item" };

function day(at: number) {
  return new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function nOf(index: number) {
  return String(index + 1).padStart(2, "0");
}

function Face({ face, name, className }: { face: number; name: string; className?: string }) {
  const letter = (name.trim()[0] || "·").toUpperCase();
  const turn = [0, 90, 180, 270, 45, 135][face % 6];
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/15 ${className ?? "size-8"}`} aria-hidden>
      <span className="absolute inset-0" style={{ background: "conic-gradient(#000 0 180deg, #fff 180deg 360deg)", transform: `rotate(${turn}deg)` }} />
      <span className="relative text-[11px] font-medium text-white mix-blend-difference">{letter}</span>
    </span>
  );
}

function YouMark({ className }: { className?: string }) {
  return <img src="/you.png" alt="" className={`rounded-full object-cover object-[center_18%] ${className ?? "size-10"}`} />;
}

function You({ onEnter }: { onEnter: () => void }) {
  const you = useSit((s) => s.you);
  const setYou = useSit((s) => s.setYou);
  const situations = useSit((s) => s.situations);
  const openSituation = useSit((s) => s.openSituation);
  const createSituation = useSit((s) => s.createSituation);
  const [name, setName] = useState("");
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-6 pt-24 text-black">
      <YouMark className="size-28" />
      <input
        value={you}
        onChange={(e) => setYou(e.target.value)}
        placeholder="Your name"
        aria-label="Your name"
        className="mt-6 w-full bg-transparent text-center text-xl outline-none placeholder:text-black/25"
      />
      <p className="mt-10 self-start text-xs text-black/40">Connected</p>
      <ul className="mt-2 w-full">
        {situations.map((sit) => (
          <li key={sit.id}>
            <button
              type="button"
              onClick={() => {
                openSituation(sit.id);
                feel("depth");
                onEnter();
              }}
              className="flex h-12 w-full items-center gap-3 rounded-full px-2 text-left text-sm active:bg-fill"
            >
              <Face face={sit.face} name={sit.name} />
              {sit.name}
            </button>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 w-full"
        onSubmit={(e) => {
          e.preventDefault();
          createSituation(name);
          if (!name.trim()) return;
          setName("");
          feel("branch");
          onEnter();
        }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="A new situation"
          aria-label="A new situation"
          className="h-11 w-full rounded-full bg-fill px-4 text-sm outline-none placeholder:text-black/30"
        />
      </form>
    </div>
  );
}

function Panel({ sit, target, onClose }: { sit: Situation; target: Target; onClose: () => void }) {
  const situations = useSit((s) => s.situations);
  const others = situations.filter((item) => item.id !== sit.id);
  const editDepth = useSit((s) => s.editDepth);
  const addLink = useSit((s) => s.addLink);
  const removeLink = useSit((s) => s.removeLink);
  const editItem = useSit((s) => s.editItem);
  const addItem = useSit((s) => s.addItem);
  const removeItem = useSit((s) => s.removeItem);

  const depth = target.kind === "depth" ? sit.depths.find((item) => item.id === target.id) : sit.depths.find((item) => item.id === sit.depthId);
  const item = target.kind === "item" ? sit.depths.flatMap((entry) => entry.items).find((entry) => entry.id === target.id) : undefined;
  const [body, setBody] = useState(target.kind === "depth" ? (depth?.body ?? "") : (item?.body ?? ""));
  const [title, setTitle] = useState(item?.title ?? "");
  const [href, setHref] = useState(item?.href ?? "");
  const [connect, setConnect] = useState(false);
  const [link, setLink] = useState("");

  function finish() {
    if (target.kind === "depth" && depth && body !== depth.body) {
      editDepth(depth.id, body);
      feel("keep");
    }
    if (item && (title !== item.title || body !== item.body || href !== item.href)) {
      editItem(item.id, { title, body, href });
      feel("keep");
    }
    onClose();
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      feel("keep");
    } catch {
      /* clipboard */
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center sm:items-center" onMouseDown={finish}>
      <div className="absolute inset-0 bg-black/20" />
      <div className="rise relative m-3 max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-4 ring-1 ring-black/10" onMouseDown={(e) => e.stopPropagation()}>
        <p className="text-xs text-black/40">{target.kind === "new-item" ? depth?.title : item?.title || depth?.title}</p>
        {target.kind === "depth" ? <p className="mt-2 text-sm text-black/45">{depth?.question}</p> : null}
        {target.kind !== "depth" ? (
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What belongs here" className="mt-3 w-full bg-transparent text-sm outline-none placeholder:text-black/25" />
        ) : null}
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          placeholder="At this depth"
          className="mt-2 w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-black/25"
        />
        {target.kind === "new-item" ? (
          <input value={href} onChange={(e) => setHref(e.target.value)} placeholder="Where it is, if it lives somewhere else" className="mt-2 h-10 w-full rounded-full bg-fill px-3 text-sm outline-none placeholder:text-black/30" />
        ) : null}
        {target.kind === "new-item" ? (
          <button
            type="button"
            onClick={() => {
              if (!addItem(title, body, href)) return;
              feel("mark");
              onClose();
            }}
            className="mt-4 h-11 w-full rounded-full bg-black text-sm text-white"
          >
            Add
          </button>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setConnect((v) => !v)} className="h-11 rounded-full bg-fill text-sm">
              Connect
            </button>
            <button type="button" onClick={() => void copy([title, body].filter(Boolean).join("\n"))} className="h-11 rounded-full bg-fill text-sm">
              Copy
            </button>
          </div>
        )}
        {connect && target.kind === "depth" && depth ? (
          <div className="mt-3">
            {depth.links.map((entry) => (
              <div key={entry.id} className="flex h-10 items-center justify-between gap-3 text-sm">
                <span className="truncate">{entry.label}</span>
                <button
                  type="button"
                  onClick={() => {
                    removeLink(depth.id, entry.id);
                    feel("drop");
                  }}
                  className="text-xs text-black/40"
                >
                  Remove
                </button>
              </div>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addLink(depth.id, link);
                setLink("");
                feel("mark");
              }}
            >
              <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="A link, or leave it" className="h-10 w-full rounded-full bg-fill px-3 text-sm outline-none placeholder:text-black/30" />
            </form>
            {others.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => {
                  addLink(depth.id, `sit:${other.id}`, other.name);
                  feel("branch");
                }}
                className="mt-2 flex h-10 w-full items-center gap-2 rounded-full px-1 text-left text-sm"
              >
                <Face face={other.face} name={other.name} className="size-6" />
                {other.name}
              </button>
            ))}
          </div>
        ) : null}
        {connect && item ? (
          <input value={href} onChange={(e) => setHref(e.target.value)} placeholder="Where it is" className="mt-3 h-10 w-full rounded-full bg-fill px-3 text-sm outline-none placeholder:text-black/30" />
        ) : null}
        {item ? (
          <button
            type="button"
            onClick={() => {
              removeItem(item.id);
              feel("drop");
              onClose();
            }}
            className="mt-4 h-11 w-full text-sm text-black/50"
          >
            Remove
          </button>
        ) : null}
      </div>
    </div>
  );
}

function LinkChip({ href, label, onSit }: { href: string; label: string; onSit: (id: string) => void }) {
  if (href.startsWith("sit:")) {
    return (
      <button type="button" onClick={() => onSit(href.slice(4))} className="text-sm underline decoration-black/20 underline-offset-4">
        {label}
      </button>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-sm underline decoration-black/20 underline-offset-4">
      {label}
    </a>
  );
}

export function Room() {
  const situations = useSit((s) => s.situations);
  const currentId = useSit((s) => s.currentId);
  const setName = useSit((s) => s.setName);
  const setFace = useSit((s) => s.setFace);
  const addPerson = useSit((s) => s.addPerson);
  const removePerson = useSit((s) => s.removePerson);
  const setDepth = useSit((s) => s.setDepth);
  const openSituation = useSit((s) => s.openSituation);
  const [home, setHome] = useState(false);
  const [menu, setMenu] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [lookN, setLookN] = useState<number | null>(null);
  const [person, setPerson] = useState("");
  const [target, setTarget] = useState<Target | null>(null);

  const sit = situations.find((item) => item.id === currentId) ?? situations[0];

  useEffect(() => {
    void useSit.persist.rehydrate();
    arm();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setVersionsOpen(false);
      setTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function open(next: Target) {
    setTarget(next);
    feel("open");
  }

  if (!sit) return null;
  if (home) return <You onEnter={() => setHome(false)} />;

  const look = sit.versions.find((version) => version.n === lookN) ?? null;
  const alongside = situations.filter(
    (other) => other.id !== sit.id && other.depths.some((depth) => depth.links.some((link) => link.href === `sit:${sit.id}`)),
  );
  const at = Math.max(0, sit.depths.findIndex((depth) => depth.id === sit.depthId));

  return (
    <div className="min-h-dvh bg-white text-black">
      <header className="sticky top-0 z-20 grid h-14 grid-cols-[auto_1fr_auto] items-center bg-white px-4">
        <button
          type="button"
          onClick={() => {
            setHome(true);
            feel("depth");
          }}
          aria-label="You"
        >
          <YouMark />
        </button>
        {look ? (
          <p className="truncate px-3 text-center text-sm text-black/50">
            {look.what} · {look.by}
          </p>
        ) : (
          <div className="flex justify-center">
            <button type="button" onClick={() => setMenu((value) => !value)} className="inline-flex h-10 items-center gap-2 rounded-full bg-fill pr-3 pl-1.5 text-sm">
              <Face face={sit.face} name={sit.name} className="size-7" />
              {sit.name}
              <Ellipsis className="size-4 text-black/40" />
            </button>
          </div>
        )}
        {look ? (
          <button type="button" onClick={() => setLookN(null)} className="text-sm">
            Now
          </button>
        ) : (
          <span className="text-sm tabular-nums text-black/40">
            {nOf(at)} / {nOf(sit.depths.length - 1)}
          </span>
        )}
        {menu && !look ? (
          <div className="rise absolute top-14 left-1/2 z-30 w-80 -translate-x-1/2 rounded-3xl bg-white p-4 shadow-[0_12px_40px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
            <label className="flex h-11 items-center gap-3 text-sm">
              <span className="text-black/40">Name</span>
              <input value={sit.name} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 bg-transparent outline-none" />
            </label>
            <div className="mt-3 flex gap-2">
              {[0, 1, 2, 3, 4, 5].map((face) => (
                <button
                  key={face}
                  type="button"
                  aria-label={`Face ${face + 1}`}
                  aria-pressed={sit.face === face}
                  onClick={() => {
                    setFace(face);
                    feel("mark");
                  }}
                >
                  <Face face={face} name={sit.name} />
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-black/40">Who is involved</p>
            <ul className="mt-1">
              {sit.people.length === 0 ? <li className="py-1 text-sm text-black/40">No one named yet.</li> : null}
              {sit.people.map((name) => (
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
                feel("mark");
              }}
            >
              <input value={person} onChange={(e) => setPerson(e.target.value)} placeholder="Add someone" aria-label="Add someone" className="h-11 w-full rounded-full bg-fill px-4 text-sm outline-none placeholder:text-black/30" />
            </form>
          </div>
        ) : null}
      </header>

      <main className="px-4 pt-4 pb-20">
        {sit.people.length > 0 || alongside.length > 0 ? (
          <p className="mb-4 flex flex-wrap gap-x-3 text-xs text-black/40">
            {sit.people.length > 0 ? <span>{sit.people.join(", ")}</span> : null}
            {alongside.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  openSituation(item.id);
                  feel("depth");
                }}
              >
                With {item.name}
              </button>
            ))}
          </p>
        ) : null}
        {sit.depths.map((depth, index) => (
          <DepthRow
            key={depth.id}
            depth={depth}
            index={index}
            on={depth.id === sit.depthId}
            body={look?.held[depth.id] ?? depth.body}
            note={!look && sit.versions.find((version) => version.what === depth.title) ? `${sit.versions.find((version) => version.what === depth.title)!.by} · ${day(sit.versions.find((version) => version.what === depth.title)!.at)}` : undefined}
            reading={!!look}
            onEnter={() => {
              setDepth(depth.id);
              setTarget(null);
              feel("depth");
            }}
            onOpen={() => open({ kind: "depth", id: depth.id })}
            onItem={(id) => open({ kind: "item", id })}
            onAdd={() => open({ kind: "new-item" })}
            onSit={openSituation}
          />
        ))}
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-20 bg-white">
        {versionsOpen ? (
          <ul className="max-h-[46dvh] overflow-y-auto border-t border-black/5 px-4">
            <li>
              <button type="button" onClick={() => { setLookN(null); setVersionsOpen(false); }} className="w-full py-3 text-left text-sm">
                Now
                <span className="mt-1 block text-black/45">The situation as it stands, at every depth.</span>
              </button>
            </li>
            {sit.versions.map((version) => {
              const id = sit.depths.find((depth) => depth.title === version.what)?.id;
              return (
                <li key={version.n} className="border-t border-black/5">
                  <button
                    type="button"
                    onClick={() => {
                      setLookN(version.n);
                      setVersionsOpen(false);
                      setTarget(null);
                      feel("depth");
                    }}
                    className="w-full py-3 text-left"
                  >
                    <span className="text-xs text-black/40">
                      {String(version.n).padStart(3, "0")} · {version.by} · {version.what} · {day(version.at)}
                    </span>
                    <span className="mt-1 block text-sm leading-snug">{id ? version.held[id] : ""}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
        <button type="button" onClick={() => setVersionsOpen((value) => !value)} className="flex h-14 w-full items-center border-t border-black/5 px-4 text-left text-sm">
          {look ? String(look.n).padStart(3, "0") : "Now"}
          <span className="ml-3 text-black/40">{look ? `${look.by} changed ${look.what}` : "The situation as it stands"}</span>
        </button>
      </footer>
      {target && !look ? <Panel sit={sit} target={target} onClose={() => setTarget(null)} /> : null}
    </div>
  );
}

function DepthRow({
  depth,
  index,
  on,
  body,
  note,
  reading,
  onEnter,
  onOpen,
  onItem,
  onAdd,
  onSit,
}: {
  depth: Depth;
  index: number;
  on: boolean;
  body: string;
  note?: string;
  reading: boolean;
  onEnter: () => void;
  onOpen: () => void;
  onItem: (id: string) => void;
  onAdd: () => void;
  onSit: (id: string) => void;
}) {
  return (
    <div className="flex gap-4">
      <div className="flex w-8 shrink-0 flex-col items-center">
        <span className={on ? "flex h-9 items-center text-sm text-black/50 tabular-nums" : "flex h-9 items-center text-sm text-black/25 tabular-nums"}>{nOf(index)}</span>
        <span className={on ? "spine-on" : "spine-off"} />
      </div>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onEnter}
          aria-current={on ? "true" : undefined}
          className={on ? "inline-flex h-9 items-center rounded-full px-3 text-sm ring-1 ring-black/15" : "inline-flex h-9 items-center rounded-full px-3 text-sm text-black/30 ring-1 ring-black/10"}
        >
          {depth.title}
        </button>
        {on ? (
          <div className="rise max-w-3xl py-5">
            <p className="text-xs text-black/35">{depth.question}</p>
            {reading ? (
              <p className="mt-3 text-sm leading-relaxed">{body || "Nothing held at this depth yet."}</p>
            ) : (
              <button type="button" onClick={onOpen} className="mt-3 block w-full text-left text-sm leading-relaxed">
                {body || "Nothing held at this depth yet."}
                {note ? <span className="mt-1 block text-xs text-black/35">{note}</span> : null}
              </button>
            )}
            {depth.links.length > 0 ? (
              <p className="mt-2 flex flex-wrap gap-x-4">
                {depth.links.map((link) => (
                  <LinkChip key={link.id} href={link.href} label={link.label} onSit={onSit} />
                ))}
              </p>
            ) : null}
            {depth.items.map((item, itemIndex) => (
              <button key={item.id} type="button" onClick={() => !reading && onItem(item.id)} className="mt-4 block w-full text-left">
                <span className="text-xs text-black/35">{nOf(itemIndex)}</span>
                <span className="mt-1 block text-sm">{item.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-black/70">{item.body}</span>
              </button>
            ))}
            {!reading ? (
              <button type="button" onClick={onAdd} className="mt-4 text-sm text-black/40">
                Add to this depth
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
