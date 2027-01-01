import Fuse from "fuse.js";
import Papa from "papaparse";

export function normalize(value) {
  return value
    .toLowerCase()
    .replace(/[.']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\bpvt\b/g, "private")
    .replace(/\bltd\b/g, "limited");
}

export function parse(text) {
  const { data, errors } = Papa.parse(text, {
    header: true,
    skipEmptyLines: "greedy",
  });
  if (
    errors.length ||
    !data.length ||
    data.some((row) => !row.company_number || !row.name)
  )
    throw Error("Invalid directory");
  return data.map((row) => ({
    ...row,
    cin: row.company_number,
    type: row.company_number.includes("PTC")
      ? "Private Limited"
      : "Public Limited",
    year: row.incorporated.slice(0, 4),
    capital: Number(row.paid_up_capital_inr),
    current: normalize(row.name),
    previous: normalize(row.old_name),
  }));
}

export function createSearch(rows) {
  const words = [
    ...new Set(
      rows
        .flatMap((r) => [...r.current.split(" "), ...r.previous.split(" ")])
        .filter(Boolean),
    ),
  ];
  const fuse = new Fuse(words, {
    threshold: 0.29,
    includeScore: true,
    ignoreLocation: true,
  });
  return function search(input) {
    if (!input.trim()) return rows;
    const query = normalize(input);
    if (!query) return [];
    if (/\d/.test(input)) {
      const id = input.toUpperCase().replace(/\s/g, "");
      return rows.filter((row) => row.cin.includes(id));
    }
    // Require every search term to match within the same name.
    const terms = query.split(" ").map((term) => {
      const scores = new Map();
      if (term.length >= 4)
        for (const { item, score } of fuse.search(term))
          scores.set(item, score);
      return (word) =>
        word.startsWith(term) ? 0 : (scores.get(word) ?? Infinity);
    });
    function rank(name) {
      if (!name) return Infinity;
      if (name === query) return 0;
      if (name.includes(query)) return 2;
      const tokens = name.split(" ");
      const penalty = terms.reduce(
        (sum, score) => sum + Math.min(...tokens.map(score)),
        0,
      );
      return penalty === 0 ? 2 : 3 + penalty;
    }
    return rows
      .map((row) => {
        const current = rank(row.current);
        const previous = rank(row.previous);
        const score = Math.min(current, previous);
        return {
          ...row,
          former: previous < current,
          approximate: score >= 3,
          rank: previous === 0 && current !== 0 ? 1 : score,
        };
      })
      .filter((row) => Number.isFinite(row.rank))
      .sort((a, b) => a.rank - b.rank);
  };
}
