import { r as __toESM } from "../_runtime.mjs";
import { Wt as require_react, y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as Check, a as Pencil, c as MapPin, d as Image$1, f as Clock, g as ChevronDown, h as ChevronRight, i as Plus, l as Link2, m as CircleDot, o as Mic, p as CircleHelp, r as Sparkles, s as MessageSquare, t as X, u as Layers, v as Box } from "../_libs/lucide-react.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-s3GqtUuO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open("ikigair", 1);
		req.onupgradeneeded = () => {
			if (!req.result.objectStoreNames.contains("blobs")) req.result.createObjectStore("blobs");
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}
async function saveAudio(id, blob) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction("blobs", "readwrite");
		tx.objectStore("blobs").put(blob, id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
	});
	db.close();
}
function fileToImage(file) {
	return new Promise((resolve, reject) => {
		const url = URL.createObjectURL(file);
		const img = new Image();
		img.onload = () => {
			const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
			const w = Math.max(1, Math.round(img.width * scale));
			const h = Math.max(1, Math.round(img.height * scale));
			const canvas = document.createElement("canvas");
			canvas.width = w;
			canvas.height = h;
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				URL.revokeObjectURL(url);
				reject(/* @__PURE__ */ new Error("Could not read the picture."));
				return;
			}
			ctx.drawImage(img, 0, 0, w, h);
			URL.revokeObjectURL(url);
			resolve(canvas.toDataURL("image/jpeg", .72));
		};
		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(/* @__PURE__ */ new Error("Could not read the picture."));
		};
		img.src = url;
	});
}
function uid() {
	return Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
}
var at = (iso) => new Date(iso).getTime();
function piece(p) {
	return {
		revisions: [],
		marks: [],
		alternatives: [],
		chosen: null,
		uncertain: false,
		held: false,
		...p
	};
}
var pieces = [
	piece({
		id: "resonance",
		kind: "observation",
		title: "Resonance",
		body: "",
		author: "",
		at: at("2026-12-02T10:00:00")
	}),
	piece({
		id: "material",
		kind: "material",
		title: "Material",
		body: "Aluminum was picked as the outer shell material because the face should read as an instrument. The hand meets maple.",
		author: "",
		at: at("2026-12-02T10:05:00")
	}),
	piece({
		id: "photo",
		kind: "image",
		title: "book computer",
		body: "",
		author: "",
		at: at("2026-12-02T10:10:00"),
		image: "/room/book-computer.jpg",
		marks: [{
			id: "m-shell",
			x: .36,
			y: .5,
			note: "shell material\nAluminum was picked as the outer shell material because the face should read as an instrument.",
			author: "",
			at: at("2026-12-02T10:12:00")
		}, {
			id: "m-wood",
			x: .5,
			y: .78,
			note: "hand\nMaple, where the hand rests.",
			author: "",
			at: at("2026-12-02T10:14:00")
		}]
	})
];
var relations = [{
	id: "r-material",
	from: "material",
	to: "photo",
	phrase: "is read on",
	author: "",
	at: at("2026-12-02T10:16:00")
}];
var seedRoom = {
	name: "book computer",
	begunAt: at("2026-12-02T10:00:00"),
	concludedAt: null,
	happening: "",
	matters: "",
	whoMayChange: "Anyone here can add a thread, mark the picture, disagree, or revise. A revision keeps the earlier wording.",
	whatLeavingKeeps: "The picture, the threads, and the earlier wordings stay. Take a copy of the record.",
	howWeKnow: "A change is kept when it is still visible on the object, in the field, and in the record.",
	pieces,
	relations,
	statementRevisions: [],
	closures: []
};
function freshRoom() {
	return structuredClone(seedRoom);
}
function authorOf(you) {
	return you.trim();
}
var useRoom = create()(persist((set) => ({
	room: freshRoom(),
	you: "",
	arrangement: "present",
	openId: null,
	heldIds: [],
	composer: null,
	setYou: (name) => set({ you: name }),
	setArrangement: (arrangement) => set({
		arrangement,
		composer: null
	}),
	openPiece: (id) => set({
		openId: id,
		composer: null
	}),
	closePiece: () => set({
		openId: null,
		composer: null
	}),
	toggleHeld: (id) => set((s) => {
		if (s.heldIds.includes(id)) return { heldIds: s.heldIds.filter((x) => x !== id) };
		return { heldIds: [...s.heldIds, id].slice(-2) };
	}),
	clearHeld: () => set({ heldIds: [] }),
	openComposer: (composer) => set({ composer }),
	closeComposer: () => set({ composer: null }),
	addPiece: (input) => {
		const id = uid();
		set((s) => {
			const author = authorOf(s.you);
			const now = Date.now();
			const piece = {
				id,
				kind: input.kind,
				title: input.title.trim() || "Untitled",
				body: input.body.trim(),
				author,
				at: now,
				uncertain: input.uncertain ?? input.kind === "question",
				held: input.held ?? input.kind === "responsibility",
				revisions: [],
				image: input.image,
				marks: [],
				alternatives: input.alternatives ?? [],
				chosen: input.chosen ?? (input.alternatives?.length ? 0 : null),
				audioKey: input.audioKey
			};
			const relations = [...s.room.relations];
			if (input.relateTo && input.phrase?.trim()) relations.push({
				id: uid(),
				from: id,
				to: input.relateTo,
				phrase: input.phrase.trim(),
				author,
				at: now
			});
			return {
				room: {
					...s.room,
					pieces: [...s.room.pieces, piece],
					relations
				},
				composer: null,
				openId: id
			};
		});
		return id;
	},
	revisePiece: (id, title, body) => set((s) => {
		const author = authorOf(s.you);
		const now = Date.now();
		return { room: {
			...s.room,
			pieces: s.room.pieces.map((p) => {
				if (p.id !== id) return p;
				if (p.title === title.trim() && p.body === body.trim()) return p;
				return {
					...p,
					revisions: [...p.revisions, {
						at: now,
						author,
						title: p.title,
						body: p.body
					}],
					title: title.trim() || p.title,
					body: body.trim()
				};
			})
		} };
	}),
	toggleUncertain: (id) => set((s) => ({ room: {
		...s.room,
		pieces: s.room.pieces.map((p) => p.id === id ? {
			...p,
			uncertain: !p.uncertain
		} : p)
	} })),
	setHeldFlag: (id, held) => set((s) => {
		const author = authorOf(s.you);
		const now = Date.now();
		return { room: {
			...s.room,
			pieces: s.room.pieces.map((p) => {
				if (p.id !== id || p.held === held) return p;
				return {
					...p,
					held,
					revisions: [...p.revisions, {
						at: now,
						author,
						title: p.title,
						body: held ? "Set down, then taken up again." : "Set down."
					}]
				};
			})
		} };
	}),
	chooseAlternative: (id, index) => set((s) => {
		const author = authorOf(s.you);
		const now = Date.now();
		return { room: {
			...s.room,
			pieces: s.room.pieces.map((p) => {
				if (p.id !== id || p.chosen === index) return p;
				const previous = p.chosen != null ? p.alternatives[p.chosen] : p.body;
				return {
					...p,
					chosen: index,
					revisions: [...p.revisions, {
						at: now,
						author,
						title: p.title,
						body: `Previously chosen: ${previous}`
					}]
				};
			})
		} };
	}),
	addMark: (pieceId, mark) => set((s) => ({ room: {
		...s.room,
		pieces: s.room.pieces.map((p) => p.id === pieceId ? {
			...p,
			marks: [...p.marks, mark]
		} : p)
	} })),
	updateMark: (pieceId, markId, note) => set((s) => ({ room: {
		...s.room,
		pieces: s.room.pieces.map((p) => p.id === pieceId ? {
			...p,
			marks: p.marks.map((m) => m.id === markId ? {
				...m,
				note
			} : m)
		} : p)
	} })),
	addRelation: (from, to, phrase) => set((s) => {
		const clean = phrase.trim();
		if (!clean || from === to) return s;
		if (s.room.relations.some((r) => (r.from === from && r.to === to || r.from === to && r.to === from) && r.phrase === clean)) return { heldIds: [] };
		return {
			heldIds: [],
			room: {
				...s.room,
				relations: [...s.room.relations, {
					id: uid(),
					from,
					to,
					phrase: clean,
					author: authorOf(s.you),
					at: Date.now()
				}]
			}
		};
	}),
	reviseStatement: (field, next) => set((s) => {
		const value = next.trim();
		if (!value || s.room[field] === value) return s;
		return { room: {
			...s.room,
			[field]: value,
			statementRevisions: [...s.room.statementRevisions, {
				field,
				previous: s.room[field],
				at: Date.now(),
				author: authorOf(s.you)
			}]
		} };
	}),
	conclude: () => set((s) => {
		if (s.room.concludedAt) return s;
		const now = Date.now();
		const author = authorOf(s.you);
		return { room: {
			...s.room,
			concludedAt: now,
			closures: [...s.room.closures, {
				at: now,
				author,
				action: "concluded"
			}]
		} };
	}),
	reopen: () => set((s) => {
		if (!s.room.concludedAt) return s;
		const now = Date.now();
		const author = authorOf(s.you);
		return { room: {
			...s.room,
			concludedAt: null,
			closures: [...s.room.closures, {
				at: now,
				author,
				action: "reopened"
			}]
		} };
	}),
	replaceRoom: (room) => set({
		room,
		openId: null,
		composer: null,
		arrangement: "present",
		heldIds: []
	}),
	restoreSeed: () => set({
		room: freshRoom(),
		openId: null,
		composer: null,
		arrangement: "present",
		heldIds: []
	})
}), {
	name: "ikigair-object-3",
	version: 1,
	skipHydration: true,
	partialize: (s) => ({
		room: s.room,
		you: s.you
	})
}));
var kindIcon = {
	observation: Pencil,
	question: CircleHelp,
	intention: Sparkles,
	image: Image$1,
	voice: Mic,
	sketch: Pencil,
	material: Layers,
	decision: CircleDot,
	experiment: Sparkles,
	responsibility: Box,
	disagreement: MessageSquare,
	proposal: MessageSquare,
	learning: Sparkles,
	return: Pencil
};
function BlackButton({ children, onClick, type = "button", disabled }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		onClick,
		disabled,
		className: "inline-flex h-11 items-center justify-center rounded-full bg-black px-5 text-sm font-medium text-white active:opacity-80 disabled:opacity-30",
		children
	});
}
function Pill({ children, onClick, active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-pressed": active,
		className: active ? "inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-black px-3 text-sm text-white" : "inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-fill px-3 text-sm text-black active:bg-line",
		children
	});
}
function HalfMark() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-flex h-4 w-4 overflow-hidden rounded-full bg-white",
		"aria-hidden": true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-full w-1/2 bg-black" })
	});
}
var kinds = [
	{
		kind: "observation",
		label: "Note",
		icon: Pencil
	},
	{
		kind: "question",
		label: "Question",
		icon: CircleHelp
	},
	{
		kind: "material",
		label: "Material",
		icon: Layers
	},
	{
		kind: "decision",
		label: "Decision",
		icon: CircleDot
	},
	{
		kind: "disagreement",
		label: "Disagree",
		icon: MessageSquare
	},
	{
		kind: "image",
		label: "Picture",
		icon: Image$1
	},
	{
		kind: "voice",
		label: "Voice",
		icon: Mic
	}
];
function Composer() {
	const composer = useRoom((s) => s.composer);
	const closeComposer = useRoom((s) => s.closeComposer);
	const openComposer = useRoom((s) => s.openComposer);
	const addPiece = useRoom((s) => s.addPiece);
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [image, setImage] = (0, import_react.useState)();
	const [audio, setAudio] = (0, import_react.useState)(null);
	const [hearError, setHearError] = (0, import_react.useState)("");
	if (!composer) return null;
	const current = composer;
	const kind = current.kind;
	async function onFile(file) {
		if (!file) return;
		setImage(await fileToImage(file));
		if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ""));
	}
	async function record() {
		setHearError("");
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const rec = new MediaRecorder(stream);
			const chunks = [];
			rec.ondataavailable = (e) => {
				if (e.data.size) chunks.push(e.data);
			};
			rec.onstop = () => {
				stream.getTracks().forEach((t) => t.stop());
				setAudio(new Blob(chunks, { type: rec.mimeType || "audio/webm" }));
			};
			rec.start();
			window.setTimeout(() => {
				if (rec.state === "recording") rec.stop();
			}, 2e4);
		} catch {
			setHearError("Can't hear from here. Write it instead.");
		}
	}
	async function submit() {
		if (!kind) return;
		const named = title.trim() || body.trim().slice(0, 48) || kind;
		if (!body.trim() && !image && !audio) return;
		const audioKey = audio ? uid() : void 0;
		if (audio && audioKey) await saveAudio(audioKey, audio);
		addPiece({
			kind,
			title: named,
			body: body.trim(),
			image,
			audioKey,
			relateTo: current.aboutId,
			phrase: current.aboutId ? "bears on" : void 0
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-0 bottom-24 z-40 mx-auto w-full max-w-xl px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-3xl bg-white p-3 shadow-[0_12px_40px_rgba(0,0,0,0.1)] ring-1 ring-black/5",
			children: !kind ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: kinds.map((item) => {
				const Icon = item.icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => openComposer({
						intent: "free",
						kind: item.kind,
						aboutId: current.aboutId
					}),
					className: "flex h-12 w-full items-center gap-3 rounded-full px-3 text-left text-sm active:bg-fill",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "size-4",
						strokeWidth: 1.75
					}), item.label]
				}) }, item.kind);
			}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-col gap-2 p-1",
				onSubmit: (e) => {
					e.preventDefault();
					submit();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex h-12 items-center gap-3 rounded-full bg-fill px-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-black/40",
							children: "Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: title,
							onChange: (e) => setTitle(e.target.value),
							className: "min-w-0 flex-1 bg-transparent outline-none placeholder:text-black/25",
							placeholder: "Short"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: body,
						onChange: (e) => setBody(e.target.value),
						rows: 3,
						placeholder: "Note",
						className: "w-full resize-none rounded-3xl bg-fill px-4 py-3 text-sm leading-snug outline-none placeholder:text-black/25"
					}),
					kind === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex h-12 cursor-pointer items-center justify-between rounded-full bg-fill px-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: image ? "Picture ready" : "Choose a picture" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-black/40",
								children: image ? "100%" : "0%"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/*",
								className: "sr-only",
								onChange: (e) => void onFile(e.target.files?.[0])
							})
						]
					}) : null,
					kind === "voice" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => void record(),
						className: "h-12 rounded-full bg-fill px-4 text-left text-sm",
						children: audio ? "Recorded" : "Record"
					}) : null,
					hearError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-2 text-xs text-black/50",
						children: hearError
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: closeComposer,
							className: "h-11 px-3 text-sm text-black/50",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlackButton, {
							type: "submit",
							children: "Add"
						})]
					})
				]
			})
		})
	});
}
function day(ts) {
	return new Date(ts).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "short"
	});
}
var kindLabel = {
	observation: "Observation",
	question: "Question",
	intention: "Intention",
	image: "Picture",
	voice: "Something said",
	sketch: "Sketch",
	material: "Material",
	decision: "Decision",
	experiment: "Experiment",
	responsibility: "A care",
	disagreement: "Disagreement",
	proposal: "Proposal",
	learning: "Learned",
	return: "Return"
};
var fieldName = {
	name: "the name of the room",
	happening: "what is happening",
	matters: "why it matters",
	whoMayChange: "what anyone may change",
	whatLeavingKeeps: "what leaving keeps",
	howWeKnow: "how we will know"
};
function indexPieces(room) {
	return new Map(room.pieces.map((p) => [p.id, p]));
}
function chronicle(room) {
	const items = [];
	const byId = indexPieces(room);
	for (const p of room.pieces) {
		items.push({
			id: `add-${p.id}`,
			at: p.at,
			pieceId: p.id,
			text: `${kindLabel[p.kind]} · ${p.title}`
		});
		p.revisions.forEach((rev, i) => {
			items.push({
				id: `rev-${p.id}-${i}`,
				at: rev.at,
				pieceId: p.id,
				text: rev.author.trim() ? `${rev.author} revised ${p.title}` : `Revised · ${p.title}`,
				detail: rev.body
			});
		});
		for (const mark of p.marks) {
			if (!mark.note.trim()) continue;
			items.push({
				id: `mark-${mark.id}`,
				at: mark.at,
				pieceId: p.id,
				text: mark.author.trim() ? `${mark.author} marked ${p.title}` : `Mark · ${p.title}`,
				detail: mark.note
			});
		}
	}
	for (const rel of room.relations) {
		const from = byId.get(rel.from);
		const to = byId.get(rel.to);
		if (!from || !to) continue;
		items.push({
			id: `rel-${rel.id}`,
			at: rel.at,
			text: rel.author.trim() ? `${rel.author} · ${from.title} ${rel.phrase} ${to.title}` : `${from.title} ${rel.phrase} ${to.title}`,
			pieceId: rel.from
		});
	}
	for (const rev of room.statementRevisions) items.push({
		id: `st-${rev.field}-${rev.at}`,
		at: rev.at,
		text: `${rev.author} revised ${fieldName[rev.field] ?? rev.field}.`,
		detail: rev.previous
	});
	for (const c of room.closures) items.push({
		id: `cl-${c.at}`,
		at: c.at,
		text: c.action === "concluded" ? `${c.author} concluded the undertaking. The record was left intact.` : `${c.author} reopened the undertaking.`
	});
	return items.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
}
function relationSentence(rel, byId) {
	const from = byId.get(rel.from);
	const to = byId.get(rel.to);
	if (!from || !to) return null;
	return {
		from,
		to,
		phrase: rel.phrase
	};
}
function Field() {
	const room = useRoom((s) => s.room);
	const openPiece = useRoom((s) => s.openPiece);
	const setArrangement = useRoom((s) => s.setArrangement);
	const heldIds = useRoom((s) => s.heldIds);
	const toggleHeld = useRoom((s) => s.toggleHeld);
	const clearHeld = useRoom((s) => s.clearHeld);
	const addRelation = useRoom((s) => s.addRelation);
	const [phrase, setPhrase] = (0, import_react.useState)("");
	const byId = indexPieces(room);
	const [a, b] = heldIds;
	const left = a ? byId.get(a) : void 0;
	const right = b ? byId.get(b) : void 0;
	function open(id) {
		setArrangement("present");
		openPiece(id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: room.pieces.map((piece) => {
			const Icon = kindIcon[piece.kind];
			const held = heldIds.includes(piece.id);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-center gap-2 border-b border-line",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => open(piece.id),
						className: "flex min-h-14 min-w-0 flex-1 items-center gap-3 text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fill",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-4",
								strokeWidth: 1.75
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-sm",
								children: piece.title || "Untitled"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-black/40",
								children: kindLabel[piece.kind]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": held ? "Release" : "Hold to relate",
						"aria-pressed": held,
						onClick: () => toggleHeld(piece.id),
						className: held ? "inline-flex h-9 w-9 items-center justify-center rounded-full bg-black text-white" : "inline-flex h-9 w-9 items-center justify-center rounded-full bg-fill text-black",
						children: held ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "size-4",
							strokeWidth: 1.75
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
							className: "size-4",
							strokeWidth: 1.75
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": `Open ${piece.title}`,
						onClick: () => open(piece.id),
						className: "inline-flex h-11 w-8 items-center justify-center text-black/30",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "size-4",
							strokeWidth: 1.75
						})
					})
				]
			}, piece.id);
		}) }),
		room.relations.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xs text-black/40",
				children: "Relations"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-2",
				children: room.relations.map((rel) => {
					const sentence = relationSentence(rel, byId);
					if (!sentence) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex min-h-12 items-center gap-2 border-b border-line text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "truncate",
								onClick: () => open(sentence.from.id),
								children: sentence.from.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 text-black/40",
								children: sentence.phrase
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "truncate",
								onClick: () => open(sentence.to.id),
								children: sentence.to.title
							})
						]
					}, rel.id);
				})
			})]
		}) : null,
		left && right ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "fixed inset-x-0 bottom-24 z-30 mx-auto flex w-full max-w-xl items-center gap-2 px-4",
			onSubmit: (e) => {
				e.preventDefault();
				if (!phrase.trim()) return;
				addRelation(left.id, right.id, phrase.trim());
				setPhrase("");
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: phrase,
					onChange: (e) => setPhrase(e.target.value),
					placeholder: "How they relate",
					"aria-label": "How they relate",
					className: "h-12 min-w-0 flex-1 rounded-full bg-fill px-4 text-sm outline-none ring-1 ring-black/5 placeholder:text-black/30"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					disabled: !phrase.trim(),
					className: "h-12 shrink-0 rounded-full bg-black px-5 text-sm text-white disabled:opacity-30",
					children: "Join"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						clearHeld();
						setPhrase("");
					},
					className: "h-12 shrink-0 rounded-full bg-fill px-4 text-sm",
					children: "Cancel"
				})
			]
		}) : null
	] });
}
function HistoryView() {
	const room = useRoom((s) => s.room);
	const openPiece = useRoom((s) => s.openPiece);
	const setArrangement = useRoom((s) => s.setArrangement);
	const items = chronicle(room);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", { children: [...items].reverse().map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
		className: "border-b border-line",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => {
				if (item.pieceId) openPiece(item.pieceId);
				setArrangement("present");
			},
			className: "flex w-full min-h-14 items-baseline gap-4 py-3 text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "w-14 shrink-0 text-xs tabular-nums text-black/40",
				children: day(item.at)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-sm",
					children: item.text
				}), item.detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-0.5 block truncate text-xs text-black/40",
					children: item.detail
				}) : null]
			})]
		})
	}, item.id)) });
}
function splitNote(note) {
	const [first, ...rest] = note.split("\n");
	return {
		title: first ?? "",
		body: rest.join("\n")
	};
}
function Stage() {
	const room = useRoom((s) => s.room);
	const openId = useRoom((s) => s.openId);
	const openPiece = useRoom((s) => s.openPiece);
	const you = useRoom((s) => s.you);
	const revisePiece = useRoom((s) => s.revisePiece);
	const addMark = useRoom((s) => s.addMark);
	const updateMark = useRoom((s) => s.updateMark);
	const chooseAlternative = useRoom((s) => s.chooseAlternative);
	const photo = room.pieces.find((p) => p.kind === "image" && p.image);
	const threads = room.pieces.filter((p) => p.kind !== "image" && p.kind !== "sketch");
	const selected = threads.find((p) => p.id === openId) ?? threads.find((p) => p.id === "material") ?? threads[0];
	const host = selected?.image ? selected : photo;
	const [markId, setMarkId] = (0, import_react.useState)("m-shell");
	const mark = host?.marks.find((m) => m.id === markId) ?? null;
	const initialMark = splitNote(mark?.note ?? "");
	const [draft, setDraft] = (0, import_react.useState)(selected?.body ?? "");
	const [markTitle, setMarkTitle] = (0, import_react.useState)(initialMark.title);
	const [markBody, setMarkBody] = (0, import_react.useState)(initialMark.body);
	(0, import_react.useEffect)(() => {
		setDraft(selected?.body ?? "");
	}, [selected?.id, selected?.body]);
	(0, import_react.useEffect)(() => {
		const parts = splitNote(mark?.note ?? "");
		setMarkTitle(parts.title);
		setMarkBody(parts.body);
	}, [mark?.id, mark?.note]);
	(0, import_react.useEffect)(() => {
		if (openId) setMarkId(null);
	}, [openId]);
	function selectThread(id) {
		openPiece(id);
		setMarkId(null);
	}
	function placeMark(e) {
		if (!host) return;
		if (e.target.closest("[data-mark]")) return;
		const rect = e.currentTarget.getBoundingClientRect();
		const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
		const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
		const id = uid();
		addMark(host.id, {
			id,
			x,
			y,
			note: "",
			author: you.trim(),
			at: Date.now()
		});
		setMarkId(id);
	}
	const dirtyThread = !!selected && draft !== selected.body;
	const nextMark = markBody.trim() ? `${markTitle.trim()}\n${markBody.trim()}` : markTitle.trim();
	const dirtyMark = !!mark && nextMark !== mark.note.trim();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-2 overflow-x-auto pb-1",
			children: threads.map((thread, i) => {
				const active = selected?.id === thread.id;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Pill, {
					active,
					onClick: () => selectThread(thread.id),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: active ? "text-white/60" : "text-black/40",
							children: i + 1
						}),
						thread.title,
						active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HalfMark, {}) : null
					]
				}, thread.id);
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6",
			children: [
				mark ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-baseline gap-2 text-sm text-black/40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: host ? host.marks.findIndex((m) => m.id === mark.id) + 1 : 1 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: markTitle,
						onChange: (e) => setMarkTitle(e.target.value),
						placeholder: "Title",
						className: "min-w-0 flex-1 bg-transparent text-sm text-black/40 outline-none placeholder:text-black/25"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: markBody,
					onChange: (e) => setMarkBody(e.target.value),
					rows: 2,
					placeholder: "Note",
					className: "mt-2 w-full resize-none bg-transparent text-base leading-snug outline-none placeholder:text-black/25"
				})] }) : selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm text-black/40",
						children: selected.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						value: draft,
						onChange: (e) => setDraft(e.target.value),
						rows: 2,
						placeholder: "Note",
						className: "mt-2 w-full resize-none bg-transparent text-base leading-snug outline-none placeholder:text-black/25"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-black/40",
					children: "No thread yet."
				}),
				dirtyMark && mark && host ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => updateMark(host.id, mark.id, nextMark),
					className: "mt-1 inline-flex h-10 items-center rounded-full bg-black px-4 text-sm text-white",
					children: "Save"
				}) : null,
				dirtyThread && selected && !mark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => revisePiece(selected.id, selected.title, draft),
					className: "mt-1 inline-flex h-10 items-center rounded-full bg-black px-4 text-sm text-white",
					children: "Save"
				}) : null
			]
		}),
		selected && selected.alternatives.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-6 flex flex-wrap gap-2",
			children: selected.alternatives.map((alt, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
				active: selected.chosen === i,
				onClick: () => chooseAlternative(selected.id, i),
				children: alt
			}, alt))
		}) : null,
		host?.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "rounded-3xl bg-fill px-3 py-4 sm:px-5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto",
				onClick: placeMark,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: host.image,
					alt: host.title,
					className: "w-full",
					draggable: false
				}), host.marks.map((item, i) => {
					const on = item.id === markId;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-mark": true,
						"aria-label": `Mark ${i + 1}`,
						onClick: (e) => {
							e.stopPropagation();
							setMarkId(item.id);
						},
						style: {
							left: `${item.x * 100}%`,
							top: `${item.y * 100}%`
						},
						className: on ? "absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black text-xs text-white" : "absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xs text-black ring-1 ring-black",
						children: i + 1
					}, item.id);
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
			className: "mt-3 flex items-center gap-1.5 text-sm text-black/40",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
				className: "size-4",
				strokeWidth: 1.75
			}), "img_2094.jpg"]
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-black/40",
			children: "No picture yet. Add one."
		})
	] });
}
var modes = [
	{
		id: "present",
		label: "Object"
	},
	{
		id: "field",
		label: "Field"
	},
	{
		id: "history",
		label: "Record"
	}
];
function TopBar() {
	const arrangement = useRoom((s) => s.arrangement);
	const setArrangement = useRoom((s) => s.setArrangement);
	const room = useRoom((s) => s.room);
	const you = useRoom((s) => s.you);
	const setYou = useRoom((s) => s.setYou);
	const [open, setOpen] = (0, import_react.useState)(false);
	const menu = (0, import_react.useRef)(null);
	const count = room.pieces.length;
	const version = String(count).padStart(3, "0");
	(0, import_react.useEffect)(() => {
		if (!open) return;
		function onPointer(e) {
			if (!menu.current?.contains(e.target)) setOpen(false);
		}
		window.addEventListener("mousedown", onPointer);
		return () => window.removeEventListener("mousedown", onPointer);
	}, [open]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-20 bg-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 max-w-xl items-center justify-between gap-3 px-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					ref: menu,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"aria-expanded": open,
						"aria-haspopup": "menu",
						onClick: () => setOpen((v) => !v),
						className: "inline-flex h-10 items-center gap-1.5 rounded-full bg-fill px-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
								className: "size-4",
								strokeWidth: 1.75
							}),
							"main",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "size-4 text-black/40",
								strokeWidth: 1.75
							})
						]
					}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "menu",
						className: "absolute top-12 left-0 z-30 w-56 rounded-3xl bg-white p-2 shadow-[0_12px_40px_rgba(0,0,0,0.08)] ring-1 ring-black/5",
						children: [modes.map((mode) => {
							const current = arrangement === mode.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "menuitem",
								onClick: () => {
									setArrangement(mode.id);
									useRoom.getState().closePiece();
									setOpen(false);
								},
								className: "flex h-11 w-full items-center justify-between rounded-full px-3 text-left text-sm active:bg-fill",
								children: [mode.label, current ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "size-4",
									strokeWidth: 1.75
								}) : null]
							}, mode.id);
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-1 flex h-11 items-center gap-2 rounded-full bg-fill px-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-black/40",
								children: "Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: you,
								onChange: (e) => setYou(e.target.value),
								placeholder: "Yours",
								className: "min-w-0 flex-1 bg-transparent text-black outline-none placeholder:text-black/25"
							})]
						})]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "min-w-0 truncate text-sm font-medium",
					children: room.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						useRoom.getState().closePiece();
						setArrangement("history");
					},
					className: "inline-flex h-10 items-center gap-1.5 rounded-full bg-fill px-3 text-sm tabular-nums",
					"aria-label": `Record ${version}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
							className: "size-4 text-black/55",
							strokeWidth: 1.75
						}),
						version,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "size-4 text-black/40",
							strokeWidth: 1.75
						})
					]
				})
			]
		})
	});
}
function Room() {
	const arrangement = useRoom((s) => s.arrangement);
	const openId = useRoom((s) => s.openId);
	const composer = useRoom((s) => s.composer);
	const openComposer = useRoom((s) => s.openComposer);
	const closeComposer = useRoom((s) => s.closeComposer);
	(0, import_react.useEffect)(() => {
		useRoom.persist.rehydrate();
	}, []);
	(0, import_react.useEffect)(() => {
		function onKey(e) {
			if (e.key !== "Escape") return;
			const s = useRoom.getState();
			if (s.composer) s.closeComposer();
			else if (s.openId) s.closePiece();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-white text-black",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto w-full max-w-xl px-5 pt-2 pb-32",
				children: arrangement === "field" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {}) : arrangement === "history" && !openId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistoryView, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stage, {})
			}),
			composer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Composer, {}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": composer ? "Close" : "Add",
					onClick: () => composer ? closeComposer() : openComposer({
						intent: "free",
						kind: null
					}),
					className: "pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-black text-white shadow-[0_8px_24px_rgba(0,0,0,0.16)] active:opacity-80",
					children: composer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
						className: "size-5",
						strokeWidth: 1.75
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "size-5",
						strokeWidth: 1.75
					})
				})
			})
		]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Room, {});
}
export { Home as component };
