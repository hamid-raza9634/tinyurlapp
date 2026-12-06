"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Link2, LayoutDashboard, MousePointerClick, Plus, Search, Copy, ExternalLink,
  Trash2, BarChart3, Zap, ShieldCheck, Globe2, Check, Menu, X, ArrowUpRight,
  QrCode, Clock3, Sparkles
} from "lucide-react";

function shortUrl(code) {
  if (typeof window === "undefined") return `/${code}`;
  return `${window.location.origin}/${code}`;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadLinks = useCallback(async () => {
    try {
      const response = await fetch("/api/links", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load links.");
      setLinks(data.links || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadLinks(); }, [loadLinks]);

  async function createLink(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!url.trim()) { setError("Paste a long URL first."); return; }
    setCreating(true);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to shorten this URL.");
      setLinks((current) => [data.link, ...current]);
      setUrl("");
      setNotice("Your short link is ready.");
    } catch (e) {
      setError(e.message);
    } finally {
      setCreating(false);
    }
  }

  async function copyLink(code) {
    const value = shortUrl(code);
    try {
      await navigator.clipboard.writeText(value);
      setCopied(code);
      setNotice("Short link copied to clipboard.");
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setError("Clipboard access was blocked. Select and copy the link manually.");
    }
  }

  async function deleteLink(id) {
    if (!window.confirm("Delete this short link? Its redirect will stop working.")) return;
    try {
      const response = await fetch(`/api/links/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete link.");
      setLinks((current) => current.filter((item) => item._id !== id));
      setNotice("Link deleted.");
    } catch (e) { setError(e.message); }
  }

  const totalClicks = useMemo(() => links.reduce((sum, item) => sum + (item.clicks || 0), 0), [links]);
  const filtered = useMemo(() => {
    const term = query.toLowerCase();
    return links.filter((item) => item.originalUrl.toLowerCase().includes(term) || item.code.toLowerCase().includes(term));
  }, [links, query]);

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col border-r border-slate-200 bg-white px-5 py-6 transition-transform lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between">
          <a href="#" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-500 text-white shadow-glow"><Link2 size={21}/></span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">linkora<span className="text-indigo-600">.</span></span>
          </a>
          <button className="rounded-lg p-2 text-slate-500 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button>
        </div>
        <div className="mt-12">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</p>
          <a href="#overview" className="flex items-center gap-3 rounded-xl bg-indigo-50 px-3 py-3 text-sm font-semibold text-indigo-700"><LayoutDashboard size={18}/> Overview</a>
          <a href="#links" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><Link2 size={18}/> My links</a>
          <a href="#analytics" className="mt-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><BarChart3 size={18}/> Analytics</a>
        </div>
        <div className="mt-auto rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-4 text-white">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10"><Sparkles size={18}/></div>
          <p className="text-sm font-bold">Make every link count.</p>
          <p className="mt-1 text-xs leading-5 text-indigo-100/70">Simple, memorable links with click tracking built in.</p>
          <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-indigo-200"><ShieldCheck size={14}/> Your links, your control</div>
        </div>
        <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">L</div>
          <div><p className="text-xs font-bold text-slate-800">Linkora Workspace</p><p className="text-[11px] text-slate-400">Personal workspace</p></div>
        </div>
      </aside>

      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setMobileOpen(false)}/>}

      <main className="min-h-screen lg:pl-[258px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/85 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 text-slate-600 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20}/></button>
            <div><p className="text-xs font-medium text-slate-400">Workspace / Overview</p><h1 className="text-base font-bold text-slate-900">Dashboard</h1></div>
          </div>
          <div className="flex items-center gap-3"><span className="hidden items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/> All systems operational</span><div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-500 text-xs font-bold text-white">L</div></div>
        </header>

        <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><p className="text-sm font-semibold text-indigo-600">YOUR LINK WORKSPACE</p><h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[34px]">Good to see you<span className="text-indigo-600">.</span></h2><p className="mt-2 text-sm text-slate-500">Create, manage, and track all your short links in one place.</p></div>
            <a href="#create" className="inline-flex w-fit items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-indigo-700"><Plus size={17}/> Create link</a>
          </div>

          <section id="create" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#25205e] via-[#39318e] to-[#5545c9] p-6 shadow-xl shadow-indigo-950/10 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border-[40px] border-white/[.06]"/>
            <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-violet-400/10 blur-3xl"/>
            <div className="relative max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-indigo-100"><Zap size={13}/> QUICK LINK GENERATOR</div>
              <h3 className="text-2xl font-bold tracking-tight text-white sm:text-[28px]">Shorten your long URL</h3>
              <p className="mt-2 text-sm text-indigo-100/75">Turn long, complicated links into clean, shareable URLs.</p>
              <form onSubmit={createLink} className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl shadow-indigo-950/20 sm:flex-row">
                <div className="flex min-w-0 flex-1 items-center gap-3 px-3"><Link2 className="shrink-0 text-slate-400" size={19}/><input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste your long URL here (https://...)" className="h-12 w-full min-w-0 border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" /></div>
                <button disabled={creating} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{creating ? "Creating..." : "Shorten URL"} <ArrowUpRight size={17}/></button>
              </form>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-indigo-100/70"><span className="flex items-center gap-1.5"><ShieldCheck size={13}/> Safe redirects</span><span className="flex items-center gap-1.5"><Zap size={13}/> Instant generation</span><span className="flex items-center gap-1.5"><BarChart3 size={13}/> Click tracking</span></div>
              {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200/30 bg-rose-500/15 px-4 py-3 text-sm text-white">{error}</p>}
              {notice && <p role="status" className="mt-4 rounded-xl border border-emerald-200/30 bg-emerald-500/15 px-4 py-3 text-sm text-white">{notice}</p>}
            </div>
          </section>

          <section id="overview" className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard icon={<Link2 size={19}/>} label="Total links" value={links.length.toLocaleString()} detail="Links created in this workspace" tone="indigo"/>
            <StatCard icon={<MousePointerClick size={19}/>} label="Total clicks" value={totalClicks.toLocaleString()} detail="Tracked visits across your links" tone="violet"/>
            <StatCard icon={<Globe2 size={19}/>} label="Active links" value={links.length.toLocaleString()} detail="Available short links" tone="emerald"/>
          </section>

          <section id="links" className="mt-9">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div><h3 className="text-lg font-bold text-slate-900">Your links</h3><p className="mt-1 text-xs text-slate-500">Manage and monitor your shortened URLs.</p></div>
              <div className="relative w-full sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search links..." className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"/></div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(130px,1fr)_90px_110px_75px] gap-4 border-b border-slate-100 bg-slate-50/80 px-6 py-3 text-[10px] font-bold uppercase tracking-[.12em] text-slate-400 md:grid"><span>Destination</span><span>Short link</span><span>Clicks</span><span>Created</span><span className="text-right">Actions</span></div>
              {loading ? <div className="p-12 text-center text-sm text-slate-400">Loading your links...</div> : filtered.length === 0 ? <div className="flex flex-col items-center px-6 py-14 text-center"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><Link2 size={22}/></div><p className="mt-4 text-sm font-bold text-slate-800">{links.length ? "No matching links" : "No links yet"}</p><p className="mt-1 max-w-xs text-xs leading-5 text-slate-400">{links.length ? "Try another search term." : "Paste a long URL above to create your first short link."}</p></div> : filtered.map((item) => <div key={item._id} className="grid gap-3 border-b border-slate-100 px-5 py-4 last:border-0 md:grid-cols-[minmax(0,1.6fr)_minmax(130px,1fr)_90px_110px_75px] md:items-center md:gap-4 md:px-6">
                <div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800" title={item.originalUrl}>{item.originalUrl}</p><p className="mt-1 text-[11px] text-slate-400">Destination URL</p></div>
                <div className="flex min-w-0 items-center gap-2"><a href={`/${item.code}`} target="_blank" rel="noreferrer" className="truncate text-sm font-semibold text-indigo-600 hover:text-indigo-800">{shortUrl(item.code)}</a><button onClick={() => copyLink(item.code)} aria-label="Copy short link" className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600">{copied === item.code ? <Check size={15}/> : <Copy size={15}/>}</button></div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><MousePointerClick size={14} className="text-slate-400"/>{(item.clicks || 0).toLocaleString()}<span className="ml-1 text-[10px] font-normal text-slate-400 md:hidden">clicks</span></div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500"><Clock3 size={13}/>{formatDate(item.createdAt)}</div>
                <div className="flex items-center justify-end gap-1"><a href={`/${item.code}`} target="_blank" rel="noreferrer" aria-label="Open short link" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><ExternalLink size={15}/></a><button onClick={() => deleteLink(item._id)} aria-label="Delete link" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15}/></button></div>
              </div>)}
            </div>
          </section>

          <section id="analytics" className="mt-7 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><div><h3 className="text-sm font-bold text-slate-900">Click performance</h3><p className="mt-1 text-xs text-slate-400">All-time clicks across your links</p></div><span className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><BarChart3 size={18}/></span></div><div className="mt-8 flex h-28 items-end gap-2">{[28,42,35,58,46,72,53,88,61,76,48,95,67,82,57,100,72,86,64,92,76,58,83,69].map((height, i) => <div key={i} className="group relative flex-1 rounded-t-md bg-indigo-100 transition hover:bg-indigo-500" style={{height: `${Math.max(8, height * (totalClicks ? 1 : .55))}%`}}><div className="absolute inset-x-0 bottom-0 rounded-t-md bg-gradient-to-t from-indigo-600 to-violet-500 opacity-80" style={{height: `${Math.max(8, height * (totalClicks ? 1 : .55))}%`}}/></div>)}</div><div className="mt-3 flex justify-between text-[10px] text-slate-400"><span>Activity preview</span><span>{totalClicks.toLocaleString()} tracked clicks</span></div><p className="mt-3 text-[10px] leading-4 text-slate-400">The bars are a visual overview, not a time-series report. Detailed click history can be added as an analytics extension.</p></div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-2"><div className="rounded-lg bg-emerald-50 p-2 text-emerald-600"><ShieldCheck size={18}/></div><h3 className="text-sm font-bold text-slate-900">Link health</h3></div><div className="mt-6 space-y-4"><HealthRow label="Active short links" value={links.length} total={Math.max(links.length, 1)}/><HealthRow label="Tracked clicks" value={totalClicks} total={Math.max(totalClicks, 1)}/></div><div className="mt-6 rounded-xl bg-slate-50 p-3"><p className="text-xs font-semibold text-slate-700">A simpler way to share</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Your short links redirect visitors to their original destinations and count each redirect.</p></div></div>
          </section>

          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-slate-200 py-6 text-[11px] text-slate-400 sm:flex-row"><span>© {new Date().getFullYear()} Linkora. Built for better links.</span><span className="flex items-center gap-3"><span>Privacy-minded analytics</span><span>•</span><span>Fast redirects</span></span></footer>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, detail, tone }) {
  const tones = {
    indigo: "bg-indigo-50 text-indigo-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{label}</span><span className={`rounded-xl p-2.5 ${tones[tone]}`}>{icon}</span></div><p className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-[11px] text-slate-400">{detail}</p></div>;
}

function HealthRow({ label, value, total }) {
  const percent = total ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return <div><div className="mb-2 flex justify-between text-xs"><span className="text-slate-500">{label}</span><span className="font-bold text-slate-800">{value.toLocaleString()}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{width: `${percent}%`}}/></div></div>;
}
