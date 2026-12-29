import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-qsnAg5wc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var QUESTIONS = [
	{
		id: "reality",
		title: "Reality",
		question: "What actually exists and happens?"
	},
	{
		id: "purpose",
		title: "Purpose",
		question: "What is worth changing or sustaining?"
	},
	{
		id: "relationship",
		title: "Relationship",
		question: "What should this mean to someone?"
	},
	{
		id: "agency",
		title: "Agency",
		question: "Who can influence what happens?"
	},
	{
		id: "system",
		title: "System",
		question: "What constituents and relationships make it possible?"
	},
	{
		id: "function",
		title: "Function",
		question: "What capabilities does it provide?"
	},
	{
		id: "behaviour",
		title: "Behaviour",
		question: "How does it respond and change?"
	},
	{
		id: "information",
		title: "Information",
		question: "How does someone understand it?"
	},
	{
		id: "interaction",
		title: "Interaction",
		question: "How does someone operate it?"
	},
	{
		id: "form",
		title: "Form",
		question: "How is it physically or spatially composed?"
	},
	{
		id: "sensory",
		title: "Sensory",
		question: "How does it feel to encounter and inhabit?"
	},
	{
		id: "construction",
		title: "Construction",
		question: "How is it made, maintained and sustained?"
	},
	{
		id: "consequence",
		title: "Consequence",
		question: "What happens because it exists?"
	},
	{
		id: "evolution",
		title: "Evolution",
		question: "How can it learn, adapt or be replaced?"
	}
];
function thingsFrom(acts) {
	const map = /* @__PURE__ */ new Map();
	for (const act of acts) {
		if (act.kind === "introduce") map.set(act.thing, {
			id: act.thing,
			name: act.name,
			origin: act.origin,
			href: act.href,
			form: "",
			previous: []
		});
		if (act.kind === "adjust") {
			const thing = map.get(act.thing);
			if (!thing) continue;
			if (thing.form) thing.previous = [...thing.previous, {
				form: thing.form,
				at: act.at,
				by: act.by
			}];
			thing.form = act.form;
		}
	}
	return [...map.values()];
}
function thingName(acts, id) {
	return thingsFrom(acts).find((thing) => thing.id === id)?.name ?? "a thing";
}
function intentionOf(acts) {
	const revises = acts.filter((act) => act.kind === "revise");
	return {
		text: revises.at(-1)?.text ?? "",
		previous: revises.at(-2)?.text ?? ""
	};
}
function examine(acts) {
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
	const state = {
		reality: things.length ? `${things.map((thing) => thing.name).join(", ")} ${things.length === 1 ? "is" : "are"} here as ${things.length === 1 ? "a reference" : "references"}${things.some((thing) => thing.origin) ? `, introduced from ${things.filter((thing) => thing.origin).map((thing) => thing.origin.charAt(0).toLowerCase() + thing.origin.slice(1)).join("; ")}` : ""}. What is actually happening is not.` : "Nothing has been introduced. The situation being lived is not here.",
		purpose: intention ? `${intention.text} No change in what a person can do has been recorded.` : "Nothing says what is worth doing. No improvement in what a person can do has been recorded.",
		relationship: "Nothing records what this is to a person. Being able to read it is not the same as having a reason to stay with it.",
		agency: `Visible to whoever has this record. Participated: ${people.length ? people.join(", ") : "no one"}. Authority: ${adopts.length ? `${adopts.map((act) => act.by).join(", ")} took something up` : "no one has taken a change up"}. ${shares.length ? `A share names ${shares.map((act) => act.scope).join(", ")}, and nothing here enforces it.` : "No scope of access has been granted."} A consequence of acting is not recorded.`,
		system: things.length + observes.length + compares.length ? `${things.length} things, ${observes.length} observations, ${offers.length} offers, ${compares.length} comparisons. An observation is not a thing. The instruments are the acts.` : "No constituents yet. A thing, an account of it, an instrument, and a relationship are not the same, and none are here.",
		function: "You can introduce, observe, change, compare, offer, take up, revise, and share. None of that changes the material outside this place.",
		behaviour: adjusts.length ? "Changing a thing keeps its earlier form beside the new one. A comparison does not change either thing." : "Nothing has changed yet. When it does, the earlier form stays. A comparison would leave both things as they are.",
		information: observes.length ? `${seen} seen, ${observes.length - seen} supposed, in the order they were made. Nothing says what matters more.` : "Nothing has been observed. There is time order, not a hierarchy of relevance or confidence.",
		interaction: "Participate is the act, on the thing in front of you. The concerns are a reading of what that has established, not a form.",
		form: things.some((thing) => thing.href) ? `${things.filter((thing) => thing.href).map((thing) => thing.name).join(", ")} carried as a reference. The thing sits in the field. Its concerns sit beside one another.` : "No reference is carried. The place is a white field, black text, a circle, and a line.",
		sensory: "An act makes a short sound. There is nothing under the hand.",
		construction: "The record stays in this browser. You can take it out or bring one in. No one else is keeping it, and nothing is agreed about who would.",
		consequence: "No outcome has been recorded. A more complete account is not yet evidence that the situation improved.",
		evolution: earlier ? `${earlier} earlier ${earlier === 1 ? "form is" : "forms are"} kept. Whether this should be replaced is not known.` : "No earlier form exists yet. Whether this should be replaced is not known."
	};
	return QUESTIONS.map((item, index) => ({
		...item,
		n: String(index + 1).padStart(2, "0"),
		state: state[item.id]
	}));
}
function actLine(act, acts) {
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
var vora = {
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
			text: "Vora makes ownership the starting point. Its first device, Aegis, is a personal AI computer that lives in your home, designed to process personal data locally rather than in the cloud."
		},
		{
			id: "o0",
			at: 2,
			by: "Vora",
			kind: "observe",
			thing: "aegis",
			confidence: "seen",
			text: "Jesse Posner and Erik Cason, with Nick George, approached Body Shop early in engineering. The device needed to feel at home in the spaces people live in."
		},
		{
			id: "i1",
			at: 3,
			by: "Mike Tribby",
			kind: "introduce",
			thing: "aegis",
			name: "Aegis",
			origin: "Cover image, CHSLD CREATIVE",
			href: "/vora/aegis.jpg"
		},
		{
			id: "o1",
			at: 4,
			by: "Kebei Li",
			kind: "observe",
			thing: "aegis",
			confidence: "seen",
			text: "As soon as technology comes into the home, it becomes interior design. The design is built around a dado joint. Wood gives Aegis a familiar, domestic character, so it can sit with books, lamps, and other everyday objects."
		},
		{
			id: "i2",
			at: 5,
			by: "Kebei Li",
			kind: "introduce",
			thing: "wip",
			name: "Vora WIP",
			origin: "Studies shown with the appearance model",
			href: "/vora/model.jpg"
		},
		{
			id: "o2",
			at: 6,
			by: "Kebei Li",
			kind: "observe",
			thing: "wip",
			confidence: "seen",
			text: "The first milestone was an appearance model built around their internal hardware, which helped them secure early-stage funding."
		},
		{
			id: "i3",
			at: 7,
			by: "Body Shop",
			kind: "introduce",
			thing: "enclosure",
			name: "Enclosure",
			origin: "The components, the fan, and the shell",
			href: "/vora/body.jpg"
		},
		{
			id: "o3",
			at: 8,
			by: "Body Shop",
			kind: "observe",
			thing: "enclosure",
			confidence: "seen",
			text: "The top machined aluminum enclosure houses most of the components, while the supporting maple wood base houses the fan and creates a natural pedestal to support the venting and thermal requirements."
		},
		{
			id: "i4",
			at: 9,
			by: "Kebei Li",
			kind: "introduce",
			thing: "light",
			name: "Light",
			origin: "Recessed between the metal body and the wooden base",
			href: "/vora/light.jpg"
		},
		{
			id: "o4",
			at: 10,
			by: "Kebei Li",
			kind: "observe",
			thing: "light",
			confidence: "seen",
			text: "Light gives Aegis a way to communicate and a sense of presence. The hearth suggested a soft glow that signals activity. It sits recessed, a quiet warm presence in the room."
		},
		{
			id: "o5",
			at: 11,
			by: "Body Shop",
			kind: "observe",
			thing: "aegis",
			confidence: "seen",
			text: "Engineering: Nick George. Industrial design: Body Shop, Kebei Li. CGI: Body Shop. Cover image: Mike Tribby, CHSLD CREATIVE."
		}
	]
};
var DB = "up-2046";
var STORE = "files";
function open() {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB, 1);
		request.onupgradeneeded = () => request.result.createObjectStore(STORE);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}
function putFile(id, file) {
	return open().then((db) => new Promise((resolve, reject) => {
		const tx = db.transaction(STORE, "readwrite");
		tx.objectStore(STORE).put(file, id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	}));
}
function getFile(id) {
	return open().then((db) => new Promise((resolve, reject) => {
		const request = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
		request.onsuccess = () => resolve(request.result ?? null);
		request.onerror = () => reject(request.error);
	}));
}
function originOf(file) {
	const size = file.size < 1024 ? `${file.size} B` : file.size < 1048576 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1048576).toFixed(1)} MB`;
	return `From this computer · ${file.type || file.name.split(".").pop() || "file"} · ${size}`;
}
var ctx = null;
function tone(freq, t, dur, gain = .03) {
	if (!ctx) ctx = new AudioContext();
	if (ctx.state === "suspended") ctx.resume();
	const o = ctx.createOscillator();
	const g = ctx.createGain();
	o.type = "triangle";
	o.frequency.value = freq;
	g.gain.setValueAtTime(gain, ctx.currentTime + t);
	g.gain.exponentialRampToValueAtTime(1e-4, ctx.currentTime + t + dur);
	o.connect(g);
	g.connect(ctx.destination);
	o.start(ctx.currentTime + t);
	o.stop(ctx.currentTime + t + dur);
}
function arm() {
	if (!ctx) ctx = new AudioContext();
	if (ctx.state === "suspended") ctx.resume();
}
function play(kind) {
	arm();
	if (kind === "act") tone(740, 0, .06, .035);
	if (kind === "take") {
		tone(523, 0, .07);
		tone(784, .08, .1, .028);
	}
	if (kind === "read") tone(494, 0, .05, .02);
	navigator.vibrate?.(8);
}
var uid = () => crypto.randomUUID().slice(0, 8);
var KINDS = /* @__PURE__ */ new Set([
	"introduce",
	"adjust",
	"observe",
	"compare",
	"offer",
	"adopt",
	"revise",
	"share"
]);
function blankSubject(name, face) {
	return {
		id: uid(),
		name,
		face,
		thingId: null,
		acts: []
	};
}
function mapCurrent(subjects, id, fn) {
	return subjects.map((subject) => subject.id === id ? fn(subject) : subject);
}
var useUp = create()(persist((set, get) => {
	const who = () => get().you.trim() || "You";
	const push = (act, thingId) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
		...subject,
		thingId: thingId ?? subject.thingId,
		acts: [...subject.acts, act]
	})) }));
	return {
		subjects: [structuredClone(vora)],
		currentId: vora.id,
		you: "",
		setYou: (you) => set({ you }),
		setName: (name) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
			...subject,
			name
		})) })),
		setFace: (face) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
			...subject,
			face
		})) })),
		openSubject: (currentId) => set({ currentId }),
		selectThing: (thingId) => set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
			...subject,
			thingId
		})) })),
		createSubject: (name) => set((s) => {
			const title = name.trim();
			if (!title) return s;
			const subject = blankSubject(title, s.subjects.length % 6);
			return {
				subjects: [...s.subjects, subject],
				currentId: subject.id
			};
		}),
		introduce: (name, origin, href, thingId) => {
			const title = name.trim();
			if (!title) return;
			const thing = thingId || uid();
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "introduce",
				thing,
				name: title,
				origin: origin.trim(),
				href: href.trim()
			}, thing);
		},
		adjust: (thing, form) => {
			const next = form.trim();
			if (!thing || !next) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "adjust",
				thing,
				form: next
			});
		},
		observe: (thing, text, confidence) => {
			const note = text.trim();
			if (!thing || !note) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "observe",
				thing,
				text: note,
				confidence
			});
		},
		compare: (thing, other) => {
			if (!thing || !other || thing === other) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "compare",
				things: [thing, other]
			});
		},
		offer: (thing, text) => {
			const note = text.trim();
			if (!thing || !note) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "offer",
				thing,
				text: note
			});
		},
		adopt: (offer) => {
			if (!offer) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "adopt",
				offer
			});
		},
		revise: (text) => {
			const next = text.trim();
			if (!next) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "revise",
				text: next
			});
		},
		share: (thing, scope) => {
			const whoWith = scope.trim();
			if (!thing || !whoWith) return;
			push({
				id: uid(),
				at: Date.now(),
				by: who(),
				kind: "share",
				thing,
				scope: whoWith
			});
		},
		bring: (raw) => {
			if (!raw || typeof raw !== "object") return false;
			const acts = raw.acts;
			if (!Array.isArray(acts) || acts.some((act) => !act || typeof act !== "object" || !KINDS.has(String(act.kind)) || typeof act.id !== "string")) return false;
			const lastThing = acts.filter((act) => act.kind === "introduce").at(-1);
			set((s) => ({ subjects: mapCurrent(s.subjects, s.currentId, (subject) => ({
				...subject,
				name: typeof raw.name === "string" ? raw.name : subject.name,
				acts,
				thingId: lastThing && lastThing.kind === "introduce" ? lastThing.thing : null
			})) }));
			return true;
		}
	};
}, {
	name: "up-2046",
	version: 2,
	skipHydration: true,
	partialize: (s) => ({
		subjects: s.subjects,
		currentId: s.currentId,
		you: s.you
	}),
	migrate: (persisted) => {
		const state = persisted;
		const subjects = (state.subjects ?? []).map((subject) => subject.id === "userplace" || subject.name === "UserPlace" ? structuredClone(vora) : subject);
		const list = subjects.length ? subjects : [structuredClone(vora)];
		return {
			subjects: list,
			currentId: list.some((subject) => subject.id === state.currentId) ? state.currentId : list[0].id,
			you: state.you ?? ""
		};
	}
}));
function stamp(at) {
	if (at < 1e11) return "as published";
	const date = new Date(at);
	return `${date.toLocaleDateString("en-US", { month: "short" }).toLowerCase()} ${date.getDate()}. ${date.getFullYear()}`;
}
function Face({ face, name, className }) {
	const letter = (name.trim()[0] || "·").toUpperCase();
	const turn = [
		0,
		90,
		180,
		270,
		45,
		135
	][face % 6];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: `relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10 ${className ?? "size-8"}`,
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute inset-0",
			style: {
				background: "conic-gradient(#000 0 180deg, #fff 180deg 360deg)",
				transform: `rotate(${turn}deg)`
			}
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "relative text-xs font-medium text-white mix-blend-difference",
			children: letter
		})]
	});
}
function YouMark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: "/you.png",
		alt: "",
		className: `rounded-full object-cover object-[center_18%] ring-1 ring-black/10 ${className ?? "size-8"}`
	});
}
function imageOf(href) {
	return /\.(jpg|jpeg|png|gif|webp|svg)(\?|$)/i.test(href);
}
function Dot({ on }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: on ? "size-2 shrink-0 rounded-full bg-black" : "size-2 shrink-0 rounded-full ring-1 ring-black/30" });
}
function Pill({ on, children, className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		...props,
		className: `inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm ${on ? "text-black" : "text-black/45"} ${className ?? ""}`,
		children
	});
}
function Home$1({ onEnter }) {
	const you = useUp((s) => s.you);
	const setYou = useUp((s) => s.setYou);
	const subjects = useUp((s) => s.subjects);
	const openSubject = useUp((s) => s.openSubject);
	const createSubject = useUp((s) => s.createSubject);
	const [name, setName] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YouMark, { className: "size-16" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-xs text-quiet",
				children: "UP-2046"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: you,
				onChange: (e) => setYou(e.target.value),
				placeholder: "Your name",
				"aria-label": "Your name",
				className: "mt-2 bg-transparent text-xl outline-none placeholder:text-black/25"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-8 grid gap-2",
				children: subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						openSubject(subject.id);
						play("read");
						onEnter();
					},
					className: "flex h-12 w-full items-center gap-3 rounded-full bg-white px-2 text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
						face: subject.face,
						name: subject.name
					}), subject.name]
				}) }, subject.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "mt-3",
				onSubmit: (e) => {
					e.preventDefault();
					createSubject(name);
					if (!name.trim()) return;
					setName("");
					play("act");
					onEnter();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "A situation",
					"aria-label": "A situation",
					className: "h-11 w-full rounded-full bg-white px-4 text-sm outline-none placeholder:text-black/30"
				})
			})
		]
	});
}
function Sheet({ title, children, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-40 flex items-end justify-center sm:items-center",
		onMouseDown: onClose,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-black/15" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rise relative m-3 w-full max-w-md rounded-3xl bg-white p-4",
			onMouseDown: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-quiet",
				children: title
			}), children]
		})]
	});
}
function Up() {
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
	const [home, setHome] = (0, import_react.useState)(false);
	const [menu, setMenu] = (0, import_react.useState)(false);
	const [depth, setDepth] = (0, import_react.useState)("reality");
	const [trace, setTrace] = (0, import_react.useState)(false);
	const [openAct, setOpenAct] = (0, import_react.useState)(null);
	const [sheet, setSheet] = (0, import_react.useState)(null);
	const [tool, setTool] = (0, import_react.useState)(null);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [seen, setSeen] = (0, import_react.useState)("seen");
	const [note, setNote] = (0, import_react.useState)("");
	const [over, setOver] = (0, import_react.useState)(false);
	const file = (0, import_react.useRef)(null);
	const pick = (0, import_react.useRef)(null);
	const subject = subjects.find((item) => item.id === currentId) ?? subjects[0];
	(0, import_react.useEffect)(() => {
		useUp.persist.rehydrate();
		const onPointer = () => arm();
		const onPaste = (event) => {
			const target = event.target;
			if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
			const files = [...event.clipboardData?.files ?? []];
			if (!files.length) return;
			event.preventDefault();
			keep(files);
		};
		window.addEventListener("pointerdown", onPointer);
		window.addEventListener("paste", onPaste);
		return () => {
			window.removeEventListener("pointerdown", onPointer);
			window.removeEventListener("paste", onPaste);
		};
	}, []);
	if (!subject) return null;
	if (home) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home$1, { onEnter: () => setHome(false) });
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
	function take(run, kind = "act") {
		run();
		setDraft("");
		setNote("");
		setTool(null);
		setSheet(null);
		play(kind);
	}
	async function keep(list) {
		for (const item of [...list]) {
			const id = crypto.randomUUID().slice(0, 8);
			await putFile(id, item);
			introduce(item.name || "Pasted", originOf(item), `file:${id}`, id);
			play("act");
		}
		setSheet(null);
	}
	function download() {
		const blob = new Blob([JSON.stringify({
			name: subject.name,
			face: subject.face,
			acts: subject.acts
		}, null, 2)], { type: "application/json" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `${subject.name || "record"}.json`;
		link.click();
		URL.revokeObjectURL(url);
		play("act");
	}
	function move(id) {
		setDepth(id);
		play("read");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-page pb-24",
		onDragOver: (event) => {
			if (![...event.dataTransfer.types].includes("Files")) return;
			event.preventDefault();
			setOver(true);
		},
		onDragLeave: () => setOver(false),
		onDrop: (event) => {
			event.preventDefault();
			setOver(false);
			if (event.dataTransfer.files.length) keep(event.dataTransfer.files);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative flex items-center gap-2 px-4 pt-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-white px-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									setHome(true);
									play("read");
								},
								"aria-label": "You",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(YouMark, {})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-black/25",
								children: "/"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMenu((v) => !v),
								className: "truncate",
								children: subject.name
							}),
							thing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-black/25",
								children: "/"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate text-black/45",
								children: thing.name
							})] }) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "ml-auto flex shrink-0 items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm tabular-nums",
							children: [
								current.n,
								" / 14",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { on: true })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTrace((v) => !v),
							className: "inline-flex h-10 items-center rounded-full bg-white px-3 text-sm text-black/70",
							children: last ? stamp(last.at) : "no record"
						})]
					}),
					menu ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rise absolute top-16 left-4 z-30 w-72 rounded-3xl bg-white p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex h-11 items-center gap-3 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-quiet",
									children: "Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: subject.name,
									onChange: (e) => setName(e.target.value),
									className: "min-w-0 flex-1 bg-transparent outline-none"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex gap-2",
								children: [
									0,
									1,
									2,
									3,
									4,
									5
								].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": `Face ${n + 1}`,
									onClick: () => {
										setFace(n);
										play("act");
									},
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
										face: n,
										name: subject.name
									})
								}, n))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: download,
								className: "mt-4 h-11 w-full rounded-full bg-page text-sm",
								children: "Take the record"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => file.current?.click(),
								className: "mt-2 h-11 w-full text-sm text-black/50",
								children: "Bring a record in"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: file,
								type: "file",
								accept: "application/json",
								className: "hidden",
								onChange: (e) => {
									const picked = e.target.files?.[0];
									if (!picked) return;
									picked.text().then((text) => {
										try {
											if (bring(JSON.parse(text))) play("take");
										} catch {}
									});
									e.target.value = "";
								}
							})
						]
					}) : null
				]
			}),
			trace ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mx-4 mt-3 max-h-[40dvh] overflow-y-auto rounded-3xl bg-white px-4",
				children: [[...subject.acts].reverse().map((act) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "border-b border-black/5 last:border-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setOpenAct(openAct === act.id ? null : act.id),
						className: "w-full py-3 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-quiet",
								children: [
									stamp(act.at),
									" · ",
									act.by
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-sm",
								children: actLine(act, subject.acts)
							}),
							openAct === act.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActBody, {
								act,
								acts: subject.acts
							}) : null
						]
					})
				}, act.id)), subject.acts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "py-4 text-sm text-quiet",
					children: "Nothing has happened."
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-8 px-4 pt-6 lg:grid-cols-[minmax(0,1fr)_16rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 overflow-x-auto",
						children: [
							things.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Pill, {
								on: item.id === thing?.id,
								className: "shrink-0",
								onClick: () => {
									selectThing(item.id);
									play("read");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { on: item.id === thing?.id }), item.name]
							}, item.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								onClick: () => pick.current?.click(),
								className: "shrink-0",
								"aria-label": "From this computer",
								children: "+"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: pick,
								type: "file",
								multiple: true,
								className: "hidden",
								onChange: (event) => {
									if (event.target.files?.length) keep(event.target.files);
									event.target.value = "";
								}
							})
						]
					}), thing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThingView, {
						subject,
						thing,
						things,
						onAdopt: (id) => take(() => adopt(id), "take"),
						onCompare: () => setSheet("compare")
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => pick.current?.click(),
						className: "mt-6 block w-full rounded-[28px] bg-white px-4 py-16 text-left text-sm text-black/40",
						children: "Drop a file, or take one from this computer."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "grid gap-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-quiet",
							children: "place"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm",
							children: subject.name
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-quiet",
							children: "scope"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Intention, {
							text: intent.text,
							previous: intent.previous,
							onRevise: (text) => take(() => revise(text))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-quiet",
							children: "members"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2 grid gap-2",
							children: [people.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-black/40",
								children: "No one has acted."
							}) : null, people.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex h-10 items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Face, {
									face: name.length,
									name,
									className: "size-7"
								}), name]
							}, name))]
						})] })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "px-4 pt-8",
				children: readings.map((item) => {
					const on = item.id === depth;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex w-8 shrink-0 flex-col items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `flex h-9 items-center text-sm tabular-nums ${on ? "text-black/50" : "text-black/25"}`,
								children: item.n
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: on ? "spine-on" : "spine-off" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 pb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => move(item.id),
								className: on ? "inline-flex h-9 items-center rounded-full bg-white px-3 text-sm ring-1 ring-black/10" : "inline-flex h-9 items-center rounded-full px-3 text-sm text-black/30",
								children: item.title
							}), on ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rise max-w-3xl py-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-quiet",
									children: item.question
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed",
									children: item.state
								})]
							}) : null]
						})]
					}, item.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "fixed inset-x-0 bottom-0 z-20 flex items-center justify-between px-4 pb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						on: !!prev,
						disabled: !prev,
						onClick: () => prev && move(prev.id),
						className: "min-w-0 max-w-[34%] disabled:text-black/20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: prev ? prev.title : "—"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setSheet("participate");
							setTool(null);
							play("read");
						},
						className: "h-11 rounded-full bg-white px-5 text-sm",
						children: "participate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
						on: !!next,
						disabled: !next,
						onClick: () => next && move(next.id),
						className: "min-w-0 max-w-[34%] disabled:text-black/20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: next ? next.title : "—"
						})
					})
				]
			}),
			over ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none fixed inset-0 z-30 bg-white/70" }) : null,
			sheet === "participate" && thing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
				title: thing.name,
				onClose: () => setSheet(null),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3",
						onSubmit: (e) => {
							e.preventDefault();
							take(() => observe(thing.id, note, seen));
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: note,
							onChange: (e) => setNote(e.target.value),
							placeholder: "What you saw",
							"aria-label": "What you saw",
							className: "h-11 w-full rounded-full bg-page px-4 text-sm outline-none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								on: seen === "seen",
								onClick: () => setSeen("seen"),
								children: "Seen"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								on: seen === "supposed",
								onClick: () => setSeen("supposed"),
								children: "Supposed"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								on: tool === "adjust",
								onClick: () => {
									setTool("adjust");
									setDraft(thing.form);
								},
								children: "Change"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								on: tool === "offer",
								onClick: () => setTool("offer"),
								children: "Offer"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								on: tool === "share",
								onClick: () => setTool("share"),
								children: "Share"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
								disabled: things.length < 2,
								onClick: () => setSheet("compare"),
								children: "Compare"
							})
						]
					}),
					tool ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
						className: "mt-3",
						onSubmit: (e) => {
							e.preventDefault();
							if (tool === "adjust") take(() => adjust(thing.id, draft));
							if (tool === "offer") take(() => offer(thing.id, draft));
							if (tool === "share") take(() => share(thing.id, draft));
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: draft,
							onChange: (e) => setDraft(e.target.value),
							placeholder: tool === "adjust" ? "What it is now" : tool === "offer" ? "What you offer" : "Who can have this",
							"aria-label": tool,
							className: "h-11 w-full rounded-full bg-page px-4 text-sm outline-none"
						})
					}) : null
				]
			}) : null,
			sheet === "participate" && !thing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				title: "Participate",
				onClose: () => setSheet(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => pick.current?.click(),
					className: "mt-4 h-11 w-full rounded-full bg-black text-sm text-white",
					children: "From this computer"
				})
			}) : null,
			sheet === "compare" && thing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				title: "Compare with",
				onClose: () => setSheet(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2",
					children: things.filter((item) => item.id !== thing.id).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => take(() => compare(thing.id, item.id)),
						className: "flex h-12 w-full items-center gap-3 text-left text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, {}), item.name]
					}) }, item.id))
				})
			}) : null
		]
	});
}
function Intention({ text, previous, onRevise }) {
	const [value, setValue] = (0, import_react.useState)(text);
	(0, import_react.useEffect)(() => setValue(text), [text]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			value,
			rows: 3,
			onChange: (e) => setValue(e.target.value),
			onBlur: () => {
				if (value.trim() && value.trim() !== text) onRevise(value);
			},
			placeholder: "What this is for",
			"aria-label": "What this is for",
			className: "w-full resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-black/25"
		}), previous ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-black/30 line-through",
			children: previous
		}) : null]
	});
}
function Held({ id, name }) {
	const [url, setUrl] = (0, import_react.useState)(null);
	const [type, setType] = (0, import_react.useState)("");
	const [text, setText] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let revoke = "";
		let alive = true;
		getFile(id).then(async (blob) => {
			if (!alive || !blob) return;
			revoke = URL.createObjectURL(blob);
			setUrl(revoke);
			setType(blob.type);
			if (blob.type.startsWith("text/") || blob.type === "application/json") setText((await blob.text()).slice(0, 4e3));
		});
		return () => {
			alive = false;
			if (revoke) URL.revokeObjectURL(revoke);
		};
	}, [id]);
	if (!url) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-[28px] bg-white px-4 py-8 text-sm text-quiet",
		children: name
	});
	if (type.startsWith("image/")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-hidden rounded-[28px] bg-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: url,
			alt: name,
			className: "max-h-80 w-full object-contain"
		})
	});
	if (type.startsWith("video/")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
		src: url,
		controls: true,
		className: "max-h-80 w-full rounded-[28px]"
	});
	if (type.startsWith("audio/")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
		src: url,
		controls: true,
		className: "w-full"
	});
	if (type === "application/pdf") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
		title: name,
		src: url,
		className: "h-96 w-full rounded-[28px] bg-white"
	});
	if (text) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
		className: "max-h-80 overflow-auto rounded-[28px] bg-white p-4 text-sm whitespace-pre-wrap",
		children: text
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: url,
		download: name,
		className: "inline-flex h-11 items-center rounded-full bg-white px-4 text-sm",
		children: name
	});
}
function ThingView({ subject, thing, things, onAdopt, onCompare }) {
	const observes = subject.acts.filter((act) => act.kind === "observe" && act.thing === thing.id);
	const offers = subject.acts.filter((act) => act.kind === "offer" && act.thing === thing.id);
	const shares = subject.acts.filter((act) => act.kind === "share" && act.thing === thing.id);
	const other = subject.acts.filter((act) => act.kind === "compare" && act.things.includes(thing.id)).at(-1);
	const otherId = other && other.kind === "compare" ? other.things.find((id) => id !== thing.id) : void 0;
	const otherName = things.find((item) => item.id === otherId)?.name;
	const was = thing.previous.at(-1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3",
		children: [
			thing.href.startsWith("file:") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Held, {
				id: thing.href.slice(5),
				name: thing.name
			}) : null,
			imageOf(thing.href) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-[28px] bg-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: thing.href,
					alt: thing.name,
					className: "max-h-80 w-full object-contain"
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-black/45",
				children: thing.origin || "Origin not recorded"
			}),
			thing.form ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm leading-relaxed",
				children: thing.form
			}) : null,
			was ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-black/30",
				children: ["was ", was.form]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-4 grid gap-4",
				children: [observes.map((act) => act.kind === "observe" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: act.confidence === "supposed" ? "text-sm leading-relaxed text-black/40" : "text-sm leading-relaxed",
					children: [act.text, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-xs text-quiet",
						children: [
							act.by,
							" · ",
							act.confidence
						]
					})]
				}, act.id) : null), offers.map((act) => {
					if (act.kind !== "offer") return null;
					const taken = subject.acts.find((item) => item.kind === "adopt" && item.offer === act.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "text-sm leading-relaxed",
						children: [act.text, taken && taken.kind === "adopt" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-1 block text-xs text-quiet",
							children: ["Taken up · ", taken.by]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onAdopt(act.id),
							className: "mt-2 inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, { on: true }), "Take this up"]
						})]
					}, act.id);
				})]
			}),
			otherName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onCompare,
				className: "mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm text-black/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dot, {}),
					"or ",
					otherName
				]
			}) : null,
			shares.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-xs text-quiet",
				children: [
					"Shared with ",
					shares.map((act) => act.kind === "share" ? act.scope : "").filter(Boolean).join(", "),
					". Not enforced."
				]
			}) : null
		]
	});
}
function ActBody({ act, acts }) {
	if (act.kind === "adjust") {
		const prior = thingsFrom(acts).find((item) => item.id === act.thing)?.previous.find((item) => item.at === act.at)?.form;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "mt-1 block text-sm text-black/50",
			children: [
				prior ? `was ${prior}. ` : "",
				"Now ",
				act.form
			]
		});
	}
	if (act.kind === "observe" || act.kind === "offer" || act.kind === "revise") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "mt-1 block text-sm text-black/50",
		children: act.text
	});
	if (act.kind === "introduce") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "mt-1 block text-sm text-black/50",
		children: act.origin || "Origin not recorded"
	});
	if (act.kind === "share") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "mt-1 block text-sm text-black/50",
		children: [
			"Scope named: ",
			act.scope,
			". Not enforced."
		]
	});
	return null;
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Up, {});
}
export { Home as component };
