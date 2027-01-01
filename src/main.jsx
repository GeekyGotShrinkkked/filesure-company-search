import React, { useState, useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Bookmark,
  Search,
  CircleHelp,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check,
  MapPin,
  Building2,
  CalendarDays,
  CircleDot,
  RotateCcw,
  ArrowUpDown,
  X,
  SlidersHorizontal,
  SearchX,
} from "lucide-react";
import { parse, createSearch } from "./search";
import Skyline from "./Skyline";
import "@fontsource-variable/inter";
import "./style.css";

const sorts = {
  "Most relevant": null,
  "Name A–Z": (a, b) => a.name.localeCompare(b.name),
  "Name Z–A": (a, b) => b.name.localeCompare(a.name),
  "Newest first": (a, b) => b.incorporated.localeCompare(a.incorporated),
  "Oldest first": (a, b) => a.incorporated.localeCompare(b.incorporated),
  "Highest capital": (a, b) => b.capital - a.capital,
  "Lowest capital": (a, b) => a.capital - b.capital,
};
const fields = [
  ["state", "State", MapPin],
  ["status", "Status", CircleDot],
  ["type", "Company type", Building2],
];
const date = (value) =>
  new Date(value + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const amount = (n) => (n >= 1e7 ? "₹" + n / 1e7 + " Cr" : "₹" + n / 1e5 + " L");
function Dropdown({ label, value, options, icon: Icon, onChange }) {
  return (
    <label className="dropdown" data-selected={!!value}>
      <Icon />
      {value || label}
      <ChevronDown />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {label !== "Sort by" && (
          <option value="">
            All {label === "Status" ? "statuses" : label.toLowerCase() + "s"}
          </option>
        )}
        {options.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
function Cin({ id }) {
  const [message, set] = useState("");
  return (
    <button
      className="cin"
      title="Copy CIN"
      onClick={async (e) => {
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(id);
          set("Copied");
        } catch {
          set("Select CIN to copy");
        }
        setTimeout(() => set(""), 1800);
      }}
    >
      {id}
      {message === "Copied" ? <Check /> : <Copy />}
      <span role="status">{message}</span>
    </button>
  );
}
function Badge({ status }) {
  return (
    <span className="badge" data-status={status}>
      {status}
    </span>
  );
}
function Highlight({ text, query }) {
  const terms = query.match(/[a-z0-9]+/gi);
  if (!terms) return text;
  return text
    .split(new RegExp("(" + terms.join("|") + ")", "ig"))
    .map((s, i) => (i % 2 ? <mark key={i}>{s}</mark> : s));
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <article>
        <button className="close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  );
}
function App() {
  const [rows, setRows] = useState([]);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState("Most relevant");
  const [page, setPage] = useState(1);
  const [modal, open] = useState(null);
  const [onlySaved, showSaved] = useState(false);
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(localStorage.filesure || "[]");
    } catch {
      return [];
    }
  });
  const input = useRef();
  const results = useRef();
  useEffect(() => {
    fetch("./companies.csv")
      .then((res) => {
        if (!res.ok) throw Error();
        return res.text();
      })
      .then((text) => setRows(parse(text)))
      .catch(() => setFailed(true));
    function shortcut(e) {
      if (
        e.key === "/" &&
        !["INPUT", "SELECT"].includes(e.target.tagName) &&
        !document.querySelector("dialog")
      ) {
        e.preventDefault();
        input.current.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const search = useMemo(() => createSearch(rows), [rows]);
  const matches = useMemo(() => search(query), [search, query]);
  const filtered = matches.filter(
    (r) =>
      (!onlySaved || saved.includes(r.cin)) &&
      Object.entries(filters).every(
        ([k, v]) =>
          !v ||
          (k === "from" ? r.year >= v : k === "to" ? r.year <= v : r[k] === v),
      ),
  );
  if (sorts[sort]) filtered.sort(sorts[sort]);
  const pages = Math.ceil(filtered.length / 10);
  const current = Math.min(page, pages || 1);
  const start = (current - 1) * 10;
  const options = (k) => [...new Set(rows.map((r) => r[k]))].sort();
  const count = Object.values(filters).filter(Boolean).length;
  function filter(k, v) {
    setFilters({ ...filters, [k]: v });
    setPage(1);
  }
  function update(q) {
    setQuery(q);
    setPage(1);
  }
  function reset() {
    setFilters({});
    setPage(1);
  }
  function toggleSaved() {
    showSaved(!onlySaved);
    reset();
    update("");
    open(null);
  }
  function bookmark(r) {
    const active = saved.includes(r.cin);
    return (
      <button
        className="save"
        aria-label={(active ? "Remove bookmark " : "Bookmark ") + r.cin}
        aria-pressed={active}
        onClick={(e) => {
          e.stopPropagation();
          const next = active
            ? saved.filter((id) => id !== r.cin)
            : [...saved, r.cin];
          setSaved(next);
          try {
            localStorage.filesure = JSON.stringify(next);
          } catch {}
        }}
      >
        <Bookmark fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  function go(p) {
    setPage(p);
    results.current.scrollIntoView({ block: "start" });
  }
  const filterControls = (
    <>
      {fields.map(([k, label, Icon]) => (
        <Dropdown
          key={k}
          icon={Icon}
          label={label}
          value={filters[k] || ""}
          options={options(k)}
          onChange={(v) => filter(k, v)}
        />
      ))}
      <button
        className="dropdown"
        data-selected={!!(filters.from || filters.to)}
        onClick={() => open("years")}
      >
        <CalendarDays />
        {filters.from || filters.to
          ? (filters.from || options("year")[0]) +
            " – " +
            (filters.to || options("year").at(-1))
          : "Incorporation year"}
        <ChevronDown />
      </button>
      <button className="reset" disabled={!count} onClick={reset}>
        <RotateCcw />
        Reset filters
      </button>
    </>
  );
  return (
    <>
      <header>
        <nav>
          <a href="./" className="logo">
            <img src="./logo.svg" alt="" />
            FileSure
          </a>
          <button aria-label="Search tips" onClick={() => open("tips")}>
            <CircleHelp />
            <span>Search tips</span>
          </button>
          <i />
          <button aria-pressed={onlySaved} onClick={toggleSaved}>
            <Bookmark />
            Saved{saved.length ? " (" + saved.length + ")" : ""}
          </button>
        </nav>
      </header>
      <section className="hero">
        <div className="wrap">
          <Skyline />
          <h1>{onlySaved ? "Saved companies" : "Company search"}</h1>
          <p>Search by company name, former name, or CIN.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go(1);
            }}
          >
            <Search />
            <input
              maxLength={100}
              ref={input}
              aria-label="Search companies"
              value={query}
              onChange={(e) => update(e.target.value)}
              placeholder="Enter company name or CIN"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  update("");
                  input.current.focus();
                }}
              >
                <X />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
            <button className="primary">Search</button>
          </form>
        </div>
      </section>
      <main className="wrap">
        <div className="filters">{filterControls}</div>
        <div className="mobile">
          <button className="dropdown" onClick={() => open("filters")}>
            <SlidersHorizontal />
            Filters {count || ""}
          </button>
          {!!count && <button onClick={reset}>Reset filters</button>}
        </div>
        <div className="toolbar" ref={results}>
          <h2 aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "company" : "companies"}
          </h2>
          {onlySaved && <button onClick={toggleSaved}>View all</button>}
          <Dropdown
            label="Sort by"
            icon={ArrowUpDown}
            value={sort}
            options={Object.keys(sorts)}
            onChange={(v) => {
              setSort(v);
              setPage(1);
            }}
          />
        </div>
        <div className="table">
          {filtered.length > 0 ? (
            <>
              <div className="grid headings">
                <span>Company name</span>
                <span>State</span>
                <span>Incorporated</span>
                <span>Paid-up capital</span>
                <span>Status</span>
              </div>
              {filtered.slice(start, start + 10).map((r) => (
                <div className="grid row" key={r.cin} onClick={() => open(r)}>
                  <div className="company">
                    <b className={"avatar c" + (r.name.charCodeAt(0) % 7)}>
                      {r.name
                        .split(" ")
                        .slice(0, 2)
                        .map((s) => s[0])}
                    </b>
                    <div>
                      <button className="name" onClick={() => open(r)}>
                        <Highlight text={r.name} query={query} />
                      </button>
                      <Cin id={r.cin} />
                      {r.former && (
                        <small>
                          Formerly <Highlight text={r.old_name} query={query} />
                        </small>
                      )}
                      {r.approximate && <small>Close match</small>}
                    </div>
                  </div>
                  <span>{r.state}</span>
                  <span>{date(r.incorporated)}</span>
                  <span>{amount(r.capital)}</span>
                  <Badge status={r.status} />
                  <div className="actions">
                    {bookmark(r)}
                    <ChevronRight />
                  </div>
                </div>
              ))}
              <div className="pagination">
                <span>
                  Showing {start + 1}–{Math.min(start + 10, filtered.length)} of{" "}
                  {filtered.length}
                </span>
                <button
                  aria-label="Previous page"
                  disabled={current === 1}
                  onClick={() => go(current - 1)}
                >
                  <ChevronLeft />
                </button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) =>
                  p === 1 || p === pages || Math.abs(p - current) <= 1 ? (
                    <button
                      key={p}
                      aria-current={current === p ? "page" : undefined}
                      onClick={() => go(p)}
                    >
                      {p}
                    </button>
                  ) : Math.abs(p - current) === 2 ? (
                    <span key={p}>…</span>
                  ) : null,
                )}
                <button
                  aria-label="Next page"
                  disabled={current === pages}
                  onClick={() => go(current + 1)}
                >
                  <ChevronRight />
                </button>
              </div>
            </>
          ) : (
            <div className="empty">
              <SearchX />
              {failed ? (
                <>
                  <h2>Couldn't load the directory</h2>
                  <button onClick={() => location.reload()}>Retry</button>
                </>
              ) : !rows.length ? (
                "Loading companies…"
              ) : (
                <>
                  <h2>
                    {onlySaved && !saved.length
                      ? "No saved companies yet"
                      : "No companies found"}
                  </h2>
                  <p>
                    {onlySaved && !saved.length
                      ? "Use the bookmark icon to save a company."
                      : count && matches.length
                        ? "Try removing a filter."
                        : /\d/.test(query)
                          ? "Check the CIN or try a company name."
                          : "Check the spelling or try fewer words."}
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      reset();
                      update("");
                      showSaved(false);
                    }}
                  >
                    View all companies
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </main>
      {modal && (
        <Modal close={() => open(null)}>
          {modal === "tips" ? (
            <>
              <h2>Search tips</h2>
              <p>
                Try a few words, even with a typo like{" "}
                <strong>Manthn Logistics</strong>. Close matches are labelled.
              </p>
              <p>
                Search a former name like <strong>Everline Foods</strong> to see
                the current company.
              </p>
              <p>
                Paste a CIN or its last few digits. Compare the full CIN to
                distinguish identical names.
              </p>
              <p>
                Press / to focus search. Select a company to view its details.
              </p>
            </>
          ) : modal === "filters" ? (
            <>
              <h2>Filters</h2>
              {filterControls}
              <button className="primary" onClick={() => open(null)}>
                Show results ({filtered.length})
              </button>
            </>
          ) : modal === "years" ? (
            <>
              <h2>Incorporation year</h2>
              {["from", "to"].map((k) => (
                <label key={k}>
                  {k === "from" ? "From" : "To"}
                  <select
                    value={filters[k] || ""}
                    onChange={(e) => filter(k, e.target.value)}
                  >
                    <option value="">Any year</option>
                    {options("year").map((y) => (
                      <option
                        key={y}
                        disabled={
                          k === "from"
                            ? filters.to && y > filters.to
                            : filters.from && y < filters.from
                        }
                      >
                        {y}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button
                className="primary"
                onClick={() =>
                  open(
                    matchMedia("(max-width: 800px)").matches ? "filters" : null,
                  )
                }
              >
                Done
              </button>
            </>
          ) : (
            <>
              <h2>{modal.name}</h2>
              <Cin id={modal.cin} />
              <p>
                <Badge status={modal.status} />
                {bookmark(modal)}
              </p>
              {modal.old_name && <p>Formerly {modal.old_name}</p>}
              <dl>
                {Object.entries({
                  State: modal.state,
                  "Company type": modal.type,
                  Incorporated: date(modal.incorporated),
                  "Paid-up capital":
                    "₹" + modal.capital.toLocaleString("en-IN"),
                }).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
