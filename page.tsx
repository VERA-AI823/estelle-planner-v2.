"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays, CheckCircle2, Clock3, House, BriefcaseBusiness, Wallet,
  Users, NotebookPen, Target, Plus, Trash2, Search, Bell, Menu, X,
  LayoutDashboard, ListTodo, ChevronLeft, ChevronRight, CircleDollarSign,
  ShoppingBasket, Sparkles, Settings, Pencil, Save, CalendarCheck,
  FileText, Heart, SlidersHorizontal
} from "lucide-react";

type Task = { id: string; title: string; category: string; due: string; priority: string; done: boolean };
type EventItem = { id: string; title: string; date: string; time: string; category: string };
type Note = { id: string; title: string; body: string; updated: string };
type Entry = { id: string; title: string; detail: string; date: string; done: boolean };

const today = new Date();
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const starterTasks: Task[] = [
  { id: "t1", title: "Review the week ahead", category: "Personal", due: dateKey(today), priority: "High", done: false },
  { id: "t2", title: "Plan household errands", category: "Household", due: dateKey(today), priority: "Medium", done: false },
  { id: "t3", title: "Check upcoming appointments", category: "Family", due: dateKey(today), priority: "Low", done: true },
];
const nav = [
  ["Overview", LayoutDashboard], ["Calendar", CalendarDays], ["Tasks", ListTodo],
  ["Household", House], ["Family", Users], ["Business", BriefcaseBusiness],
  ["Finances", Wallet], ["Notes", NotebookPen], ["Goals", Target],
] as const;

function readStore<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(starterTasks);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [entries, setEntries] = useState<Record<string, Entry[]>>({});
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskCategory, setTaskCategory] = useState("Personal");
  const [taskDue, setTaskDue] = useState(dateKey(today));
  const [taskPriority, setTaskPriority] = useState("Medium");
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(dateKey(today));
  const [eventTime, setEventTime] = useState("09:00");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [budgetName, setBudgetName] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [budgetItems, setBudgetItems] = useState<{id:string;name:string;amount:number}[]>([]);
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDetail, setSectionDetail] = useState("");
  const [sectionDate, setSectionDate] = useState(dateKey(today));

  useEffect(() => {
    setTasks(readStore("estelle_tasks", starterTasks));
    setEvents(readStore("estelle_events", []));
    setNotes(readStore("estelle_notes", []));
    setEntries(readStore("estelle_entries", {}));
    setBudgetItems(readStore("estelle_budget", []));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem("estelle_tasks", JSON.stringify(tasks)); }, [tasks, ready]);
  useEffect(() => { if (ready) localStorage.setItem("estelle_events", JSON.stringify(events)); }, [events, ready]);
  useEffect(() => { if (ready) localStorage.setItem("estelle_notes", JSON.stringify(notes)); }, [notes, ready]);
  useEffect(() => { if (ready) localStorage.setItem("estelle_entries", JSON.stringify(entries)); }, [entries, ready]);
  useEffect(() => { if (ready) localStorage.setItem("estelle_budget", JSON.stringify(budgetItems)); }, [budgetItems, ready]);

  const completed = tasks.filter(t => t.done).length;
  const pending = tasks.filter(t => !t.done).length;
  const todayEvents = events.filter(e => e.date === dateKey(today)).length;
  const filteredTasks = useMemo(() => tasks.filter(t =>
    (active === "Tasks" || active === "Overview" || t.category === active) &&
    (t.title.toLowerCase().includes(query.toLowerCase()) || t.category.toLowerCase().includes(query.toLowerCase()))
  ), [tasks, active, query]);

  const addTask = () => {
    if (!taskTitle.trim()) return;
    setTasks(prev => [{ id: uid(), title: taskTitle.trim(), category: taskCategory, due: taskDue, priority: taskPriority, done: false }, ...prev]);
    setTaskTitle("");
  };
  const addEvent = () => {
    if (!eventTitle.trim()) return;
    setEvents(prev => [...prev, { id: uid(), title: eventTitle.trim(), date: eventDate, time: eventTime, category: "Personal" }].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time)));
    setEventTitle("");
  };
  const addNote = () => {
    if (!noteTitle.trim() && !noteBody.trim()) return;
    setNotes(prev => [{ id: uid(), title: noteTitle.trim() || "Untitled note", body: noteBody, updated: new Date().toLocaleDateString() }, ...prev]);
    setNoteTitle(""); setNoteBody("");
  };
  const addEntry = () => {
    if (!sectionTitle.trim()) return;
    setEntries(prev => ({ ...prev, [active]: [{ id: uid(), title: sectionTitle.trim(), detail: sectionDetail.trim(), date: sectionDate, done: false }, ...(prev[active] || [])] }));
    setSectionTitle(""); setSectionDetail("");
  };
  const addBudget = () => {
    const amount = Number(budgetAmount);
    if (!budgetName.trim() || !budgetAmount || !Number.isFinite(amount) || amount < 0) return;
    setBudgetItems(prev => [...prev, { id: uid(), name: budgetName.trim(), amount }]);
    setBudgetName(""); setBudgetAmount("");
  };

  const dateLabel = today.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const monthName = month.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth()+1, 0).getDate();
  const upcoming = events.filter(e => e.date >= dateKey(today)).slice(0, 5);
  const genericEntries = entries[active] || [];

  const Sidebar = () => <div className="flex h-full flex-col">
    <div className="px-6 pt-7 pb-8">
      <div className="font-serif text-[27px] tracking-[.25em] text-[#d5bd8d]">ESTELLE</div>
      <div className="mt-2 text-[9px] tracking-[.24em] text-[#938a75]">THE ART OF ORGANISATION</div>
    </div>
    <div className="px-3 text-[9px] font-semibold tracking-[.2em] text-[#827b6b]">WORKSPACE</div>
    <nav className="mt-3 space-y-1 px-3">
      {nav.map(([name, Icon]) => <button key={name} onClick={() => {setActive(name);setMobileNav(false);}} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13px] transition ${active===name ? "bg-[#c9ad78]/10 text-[#e0c99b]" : "text-[#aaa596] hover:bg-white/[.04] hover:text-[#eee9df]"}`}>
        <Icon size={17} strokeWidth={1.7}/><span>{name}</span>{active===name && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#c9ad78]"/>}
      </button>)}
    </nav>
    <div className="mt-auto border-t border-[#35352c] p-5">
      <div className="rounded-xl border border-[#464234] bg-[#22231c] p-4">
        <Sparkles size={17} className="text-[#c9ad78]"/>
        <p className="mt-3 text-xs text-[#e4ddce]">Make space for what matters.</p>
        <p className="mt-1 text-[10px] leading-5 text-[#8e897c]">A calmer way to manage your day.</p>
      </div>
      <div className="mt-4 text-[9px] tracking-[.18em] text-[#716d61]">ESTELLE · PERSONAL EDITION</div>
    </div>
  </div>;

  const TaskRows = ({items}:{items:Task[]}) => <div className="mt-4 space-y-2">
    {items.length===0 && <div className="rounded-xl border border-dashed border-[#454337] p-6 text-center text-xs text-[#888374]">Nothing here yet. Add an item to get started.</div>}
    {items.map(task => <div key={task.id} className="flex items-center gap-3 rounded-xl border border-[#39392f] bg-[#202119] px-4 py-3">
      <input aria-label={`Complete ${task.title}`} type="checkbox" checked={task.done} onChange={() => setTasks(prev=>prev.map(t=>t.id===task.id?{...t,done:!t.done}:t))} className="h-4 w-4 accent-[#c9ad78]"/>
      <div className="min-w-0 flex-1"><div className={`text-[13px] ${task.done?"text-[#777568] line-through":"text-[#e9e3d8]"}`}>{task.title}</div><div className="mt-1 text-[10px] text-[#898476]">{task.category} · Due {task.due}</div></div>
      <span className={`rounded-full px-2 py-1 text-[9px] ${task.priority==="High"?"bg-[#613b31]/40 text-[#e0a28e]":task.priority==="Low"?"bg-[#343a30] text-[#aab79b]":"bg-[#51472f]/40 text-[#d7c18f]"}`}>{task.priority}</span>
      <button aria-label="Delete task" onClick={()=>setTasks(prev=>prev.filter(t=>t.id!==task.id))} className="p-1 text-[#777568] hover:text-[#e0a28e]"><Trash2 size={15}/></button>
    </div>)}
  </div>;

  const SectionHeader = ({eyebrow,title,subtitle}:{eyebrow:string;title:string;subtitle:string}) => <div className="mb-7"><div className="text-[9px] font-semibold tracking-[.24em] text-[#b99c68]">{eyebrow}</div><h2 className="mt-2 font-serif text-3xl font-normal text-[#eee9df] md:text-[38px]">{title}</h2><p className="mt-2 text-xs text-[#938e80]">{subtitle}</p></div>;

  return <main className="min-h-screen bg-[#171812] text-[#eee9df] md:flex">
    <aside className="hidden w-[250px] shrink-0 border-r border-[#35352c] bg-[#191a14] md:block"><Sidebar/></aside>
    {mobileNav && <div className="fixed inset-0 z-50 bg-black/70 md:hidden" onClick={()=>setMobileNav(false)}><aside className="h-full w-[285px] border-r border-[#454337] bg-[#191a14]" onClick={e=>e.stopPropagation()}><div className="flex justify-end p-3"><button onClick={()=>setMobileNav(false)}><X/></button></div><Sidebar/></aside></div>}
    <section className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#35352c] bg-[#171812]/95 px-5 py-4 backdrop-blur md:px-10">
        <div className="flex items-center gap-3">
          <button className="md:hidden text-[#c9ad78]" onClick={()=>setMobileNav(true)}><Menu/></button>
          <div><div className="text-[9px] tracking-[.22em] text-[#b99c68]">PERSONAL COMMAND CENTRE</div><div className="mt-1 text-sm text-[#d8d1c3]">{active}</div></div>
        </div>
        <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-[11px] text-[#d8d1c3]">Personal workspace</div><div className="text-[9px] text-[#817b6d]">Your information stays on this device</div></div><div className="grid h-9 w-9 place-items-center rounded-full border border-[#6a5a3b] bg-[#c9ad78]/10 text-xs text-[#d9c294]">E</div></div>
      </header>
      <div className="mx-auto max-w-[1400px] px-5 py-7 md:px-10 md:py-10">
        {active==="Overview" && <>
          <SectionHeader eyebrow="TUESDAY · YOUR DAILY OVERVIEW" title="Good day." subtitle={`${dateLabel} · Make room for what matters.`}/>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[{label:"Total tasks",value:tasks.length,Icon:ListTodo},{label:"Completed",value:completed,Icon:CheckCircle2},{label:"To do",value:pending,Icon:Clock3},{label:"Today's events",value:todayEvents,Icon:CalendarCheck}].map(({label,value,Icon})=><div key={label} className="rounded-2xl border border-[#39392f] bg-[#202119] p-5"><Icon size={18} className="text-[#c9ad78]"/><div className="mt-5 font-serif text-3xl">{value}</div><div className="mt-1 text-[10px] tracking-wide text-[#918b7d]">{label.toUpperCase()}</div></div>)}
          </div>
          <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7">
              <div className="flex items-center justify-between"><div><div className="text-[9px] tracking-[.2em] text-[#b99c68]">STAY ON TOP OF IT</div><h3 className="mt-2 font-serif text-2xl">Daily priorities</h3></div><span className="text-[10px] text-[#938e80]">{pending} remaining</span></div>
              <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_130px_130px]">
                <input value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="What needs to get done?" className="min-w-0 rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs outline-none focus:border-[#b99c68]"/>
                <select value={taskCategory} onChange={e=>setTaskCategory(e.target.value)} className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"><option>Personal</option><option>Household</option><option>Family</option><option>Business</option><option>Finances</option></select>
                <button onClick={addTask} className="flex items-center justify-center gap-2 rounded-xl bg-[#c9ad78] px-4 py-3 text-xs font-semibold text-[#211e16] hover:bg-[#dcc493]"><Plus size={15}/> Add task</button>
              </div>
              <TaskRows items={tasks.slice(0,6)}/>
              <button onClick={()=>setActive("Tasks")} className="mt-4 text-[10px] tracking-wide text-[#c9ad78]">VIEW ALL TASKS →</button>
            </div>
            <div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7">
              <div className="text-[9px] tracking-[.2em] text-[#b99c68]">COMING UP</div><h3 className="mt-2 font-serif text-2xl">Your calendar</h3>
              <div className="mt-5 space-y-3">{upcoming.length===0?<p className="rounded-xl border border-dashed border-[#454337] p-5 text-xs text-[#898476]">No upcoming events. Add an appointment in Calendar.</p>:upcoming.map(ev=><div key={ev.id} className="flex gap-3 border-b border-[#39392f] pb-3"><div className="min-w-[54px] text-center"><div className="text-[9px] text-[#b99c68]">{new Date(ev.date+"T12:00:00").toLocaleDateString("en-US",{month:"short"}).toUpperCase()}</div><div className="font-serif text-xl">{new Date(ev.date+"T12:00:00").getDate()}</div></div><div><div className="text-xs">{ev.title}</div><div className="mt-1 text-[10px] text-[#898476]">{ev.time}</div></div></div>)}</div>
              <button onClick={()=>setActive("Calendar")} className="mt-4 text-[10px] text-[#c9ad78]">OPEN CALENDAR →</button>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">{[["Household",House],["Family",Users],["Business",BriefcaseBusiness],["Finances",Wallet]].map(([name,Icon])=>{const I=Icon as typeof House;return <button key={name as string} onClick={()=>setActive(name as string)} className="flex items-center gap-3 rounded-xl border border-[#39392f] bg-[#202119] p-4 text-left text-xs text-[#d8d1c3] hover:border-[#8a744e]"><I size={17} className="text-[#c9ad78]"/>{name as string}<ChevronRight size={14} className="ml-auto text-[#817b6d]"/></button>})}</div>
        </>}
        {active==="Tasks" && <><SectionHeader eyebrow="PLAN WITH PURPOSE" title="Task manager" subtitle="Capture priorities, set deadlines, and keep moving."/><div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7"><div className="grid gap-2 md:grid-cols-[1fr_130px_150px_120px_auto]"><input value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} placeholder="Task name" className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><select value={taskCategory} onChange={e=>setTaskCategory(e.target.value)} className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"><option>Personal</option><option>Household</option><option>Family</option><option>Business</option><option>Finances</option></select><input type="date" value={taskDue} onChange={e=>setTaskDue(e.target.value)} className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><select value={taskPriority} onChange={e=>setTaskPriority(e.target.value)} className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"><option>Low</option><option>Medium</option><option>High</option></select><button onClick={addTask} className="rounded-xl bg-[#c9ad78] px-4 py-3 text-xs font-semibold text-[#211e16]"><Plus size={15} className="inline"/> Add</button></div><div className="mt-6"><div className="mb-3 text-[10px] tracking-[.18em] text-[#b99c68]">ALL TASKS · {tasks.length}</div><TaskRows items={filteredTasks}/></div></div></>}
        {active==="Calendar" && <><SectionHeader eyebrow="DATES & APPOINTMENTS" title="Calendar" subtitle="Keep important dates and plans in view."/><div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]"><div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7"><div className="flex items-center justify-between"><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()-1,1))} className="rounded-lg p-2 hover:bg-white/5"><ChevronLeft size={18}/></button><h3 className="font-serif text-2xl">{monthName}</h3><button onClick={()=>setMonth(new Date(month.getFullYear(),month.getMonth()+1,1))} className="rounded-lg p-2 hover:bg-white/5"><ChevronRight size={18}/></button></div><div className="mt-6 grid grid-cols-7 gap-1 text-center text-[9px] tracking-wide text-[#938e80]">{["SUN","MON","TUE","WED","THU","FRI","SAT"].map(d=><div key={d} className="py-2">{d}</div>)}</div><div className="grid grid-cols-7 gap-1">{Array.from({length:firstDay},(_,i)=><div key={"blank"+i} className="min-h-12"/>)}{Array.from({length:daysInMonth},(_,i)=>{const d=new Date(month.getFullYear(),month.getMonth(),i+1);const key=dateKey(d);const has=events.some(e=>e.date===key);return <div key={key} className={`flex min-h-12 flex-col items-center rounded-lg py-2 text-xs ${key===dateKey(today)?"bg-[#c9ad78] font-bold text-[#211e16]":"text-[#d8d1c3] hover:bg-white/5"}`}><span>{i+1}</span>{has&&<span className={`mt-1 h-1 w-1 rounded-full ${key===dateKey(today)?"bg-[#211e16]":"bg-[#c9ad78]"}`}/>}</div>})}</div></div><div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7"><div className="text-[9px] tracking-[.2em] text-[#b99c68]">NEW APPOINTMENT</div><h3 className="mt-2 font-serif text-2xl">Add to calendar</h3><div className="mt-5 space-y-3"><input value={eventTitle} onChange={e=>setEventTitle(e.target.value)} placeholder="Appointment or event" className="w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><input type="date" value={eventDate} onChange={e=>setEventDate(e.target.value)} className="w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><input type="time" value={eventTime} onChange={e=>setEventTime(e.target.value)} className="w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><button onClick={addEvent} className="w-full rounded-xl bg-[#c9ad78] px-4 py-3 text-xs font-semibold text-[#211e16]">Save appointment</button></div><div className="mt-7 text-[9px] tracking-[.2em] text-[#b99c68]">SCHEDULE</div><div className="mt-3 space-y-2">{events.length===0?<p className="text-xs text-[#898476]">Your saved events will appear here.</p>:events.map(e=><div key={e.id} className="flex items-center gap-2 rounded-lg bg-[#26271f] p-3"><div className="min-w-0 flex-1"><div className="text-xs">{e.title}</div><div className="mt-1 text-[10px] text-[#898476]">{e.date} · {e.time}</div></div><button onClick={()=>setEvents(prev=>prev.filter(x=>x.id!==e.id))} className="text-[#817b6d]"><Trash2 size={14}/></button></div>)}</div></div></div></>}
        {active==="Notes" && <><SectionHeader eyebrow="THOUGHTS & INFORMATION" title="Notes" subtitle="A private place for ideas, lists, and important details."/><div className="grid gap-5 lg:grid-cols-[.8fr_1.2fr]"><div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5"><h3 className="font-serif text-2xl">New note</h3><input value={noteTitle} onChange={e=>setNoteTitle(e.target.value)} placeholder="Note title" className="mt-5 w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><textarea value={noteBody} onChange={e=>setNoteBody(e.target.value)} placeholder="Write anything you want to remember..." rows={7} className="mt-3 w-full resize-y rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs outline-none focus:border-[#b99c68]"/><button onClick={addNote} className="mt-3 w-full rounded-xl bg-[#c9ad78] px-4 py-3 text-xs font-semibold text-[#211e16]"><Save size={14} className="mr-2 inline"/>Save note</button></div><div className="space-y-3">{notes.length===0?<div className="rounded-2xl border border-dashed border-[#454337] p-8 text-center text-xs text-[#898476]">No notes saved yet.</div>:notes.map(n=><div key={n.id} className="rounded-2xl border border-[#39392f] bg-[#202119] p-5"><div className="flex items-center justify-between"><h4 className="font-serif text-xl">{n.title}</h4><button onClick={()=>setNotes(prev=>prev.filter(x=>x.id!==n.id))} className="text-[#817b6d]"><Trash2 size={14}/></button></div><p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-[#b8b1a3]">{n.body}</p><div className="mt-4 text-[9px] text-[#817b6d]">{n.updated}</div></div>)}</div></div></>}
        {active==="Finances" && <><SectionHeader eyebrow="MONEY & PLANNING" title="Finances" subtitle="Keep an organised overview of planned expenses. This is a manual tracker, not a bank connection."/><div className="grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-[#39392f] bg-[#202119] p-6"><CircleDollarSign className="text-[#c9ad78]"/><div className="mt-5 font-serif text-3xl">${budgetItems.reduce((s,x)=>s+x.amount,0).toFixed(2)}</div><div className="mt-1 text-[10px] tracking-wide text-[#918b7d]">TRACKED ITEMS TOTAL</div></div><div className="rounded-2xl border border-[#39392f] bg-[#202119] p-6"><Wallet className="text-[#c9ad78]"/><div className="mt-5 font-serif text-3xl">{budgetItems.length}</div><div className="mt-1 text-[10px] tracking-wide text-[#918b7d]">RECORDED EXPENSES / BILLS</div></div></div><div className="mt-5 rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7"><h3 className="font-serif text-2xl">Add an item</h3><div className="mt-4 grid gap-2 sm:grid-cols-[1fr_180px_auto]"><input value={budgetName} onChange={e=>setBudgetName(e.target.value)} placeholder="Bill or expense name" className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><input type="number" min="0" step="0.01" value={budgetAmount} onChange={e=>setBudgetAmount(e.target.value)} placeholder="Amount ($)" className="rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><button onClick={addBudget} className="rounded-xl bg-[#c9ad78] px-4 py-3 text-xs font-semibold text-[#211e16]">Add item</button></div><div className="mt-5 space-y-2">{budgetItems.map(b=><div key={b.id} className="flex items-center rounded-xl bg-[#26271f] p-4"><span className="flex-1 text-xs">{b.name}</span><span className="mr-4 text-xs text-[#d5bd8d]">${b.amount.toFixed(2)}</span><button onClick={()=>setBudgetItems(prev=>prev.filter(x=>x.id!==b.id))} className="text-[#817b6d]"><Trash2 size={14}/></button></div>)}</div></div></>}
        {["Household","Family","Business","Goals"].includes(active) && <><SectionHeader eyebrow="YOUR PERSONAL WORKSPACE" title={active} subtitle={active==="Household"?"Manage home routines, errands, groceries, and maintenance.":active==="Family"?"Keep family plans, important dates, and shared responsibilities together.":active==="Business"?"Organise projects, clients, meetings, and follow-ups.":"Set meaningful goals and keep track of the next steps."}/><div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]"><div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7"><div className="text-[9px] tracking-[.2em] text-[#b99c68]">ADD TO {active.toUpperCase()}</div><h3 className="mt-2 font-serif text-2xl">New item</h3><div className="mt-5 space-y-3"><input value={sectionTitle} onChange={e=>setSectionTitle(e.target.value)} placeholder={active==="Household"?"e.g. Weekly grocery shop":active==="Family"?"e.g. School event":active==="Business"?"e.g. Follow up with client":"e.g. Plan a holiday"} className="w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><textarea value={sectionDetail} onChange={e=>setSectionDetail(e.target.value)} placeholder="Details or notes (optional)" rows={3} className="w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><input type="date" value={sectionDate} onChange={e=>setSectionDate(e.target.value)} className="w-full rounded-xl border border-[#454337] bg-[#171812] px-3 py-3 text-xs"/><button onClick={addEntry} className="w-full rounded-xl bg-[#c9ad78] px-4 py-3 text-xs font-semibold text-[#211e16]">Save item</button></div></div><div className="rounded-2xl border border-[#39392f] bg-[#1e1f18] p-5 md:p-7"><div className="text-[9px] tracking-[.2em] text-[#b99c68]">SAVED ITEMS</div><h3 className="mt-2 font-serif text-2xl">{active} list</h3><div className="mt-5 space-y-2">{genericEntries.length===0?<div className="rounded-xl border border-dashed border-[#454337] p-8 text-center text-xs text-[#898476]">No items yet. Add your first one.</div>:genericEntries.map(entry=><div key={entry.id} className="flex items-start gap-3 rounded-xl border border-[#39392f] bg-[#202119] p-4"><input type="checkbox" checked={entry.done} onChange={()=>setEntries(prev=>({...prev,[active]:(prev[active]||[]).map(x=>x.id===entry.id?{...x,done:!x.done}:x)}))} className="mt-1 accent-[#c9ad78]"/><div className="min-w-0 flex-1"><div className={`text-xs ${entry.done?"text-[#817b6d] line-through":""}`}>{entry.title}</div>{entry.detail&&<p className="mt-2 whitespace-pre-wrap text-[11px] leading-5 text-[#928c7d]">{entry.detail}</p>}<div className="mt-2 text-[9px] text-[#817b6d]">{entry.date}</div></div><button onClick={()=>setEntries(prev=>({...prev,[active]:(prev[active]||[]).filter(x=>x.id!==entry.id)}))} className="text-[#817b6d]"><Trash2 size={14}/></button></div>)}</div></div></div></>}
        <footer className="mt-12 border-t border-[#35352c] pt-5 text-center text-[9px] tracking-[.2em] text-[#716d61]">ESTELLE · THE ART OF BEING ORGANISED</footer>
      </div>
    </section>
  </main>;
}
