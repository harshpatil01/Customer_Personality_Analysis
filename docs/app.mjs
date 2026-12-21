import { sample, parse, segment, csv } from "./model.mjs";
const el = (id) => document.getElementById(id);
const euro = (n) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(
    n,
  );
let rows = sample(),
  selected = 1,
  source = "Synthetic sample";
const fields = ["days", "orders", "spend"];
const limits = () =>
  Object.fromEntries(fields.map((id) => [id, Number(el(id).value)]));
const still = matchMedia("(prefers-reduced-motion: reduce)");
const shown = new Map();
// Count the displayed figure up or down to the new value. The value itself is exact.
function countTo(node, count, total) {
  const label = (n) =>
    n + " · " + ((100 * n) / total).toFixed(1) + "%";
  const from = shown.get(node) ?? 0;
  shown.set(node, count);
  if (still.matches || from === count) return (node.textContent = label(count));
  node.classList.remove("tick");
  void node.offsetWidth;
  node.classList.add("tick");
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / 450);
    const n = Math.round(from + (count - from) * (1 - (1 - t) ** 3));
    node.textContent = label(t < 1 ? n : count);
    if (t < 1 && shown.get(node) === count) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
let changed = Date.now();
function stamp() {
  const s = Math.round((Date.now() - changed) / 1000);
  el("stamp").textContent =
    "· recalculated " + (s < 2 ? "just now" : s < 60 ? s + "s ago" : Math.floor(s / 60) + "m ago");
}
setInterval(stamp, 1000);
const buttons = segment(rows, limits()).map((group, i) => {
  const button = document.createElement("button");
  button.style.setProperty("--row", i);
  button.innerHTML = "<span></span><span class='bar' aria-hidden='true'><i></i></span><b></b>";
  button.firstChild.textContent = group.name;
  button.onclick = () => {
    selected = i;
    render();
  };
  el("mix").append(button);
  return button;
});
function render() {
  const rules = limits();
  for (const id of fields)
    el(id + "Val").textContent = id === "spend" ? "€" + rules[id] : rules[id];
  el("source").textContent =
    source + " · " + rows.length.toLocaleString("en-IE") + " buyers";
  el("query").innerHTML =
    "<b>regular</b>  = orders ≥ " + rules.orders + " AND spend ≥ €" + rules.spend +
    "\n<b>inactive</b> = days_since_purchase > " + rules.days;
  changed = Date.now();
  stamp();
  const groups = segment(rows, rules);
  groups.forEach((g, i) => {
    const button = buttons[i];
    button.setAttribute("aria-pressed", String(i === selected));
    button.querySelector(".bar i").style.width =
      ((100 * g.count) / rows.length).toFixed(2) + "%";
    countTo(button.querySelector("b"), g.count, rows.length);
  });
  const g = groups[selected];
  const detail = el("detail");
  detail.replaceChildren();
  const heading = document.createElement("strong");
  heading.textContent = g.name + " · " + euro(g.cents / 100) + " spent";
  const message = document.createElement("p");
  message.textContent = g.count
    ? g.idea
    : "No customers meet these rules. Adjust the thresholds or choose another segment.";
  detail.append(heading, message);
}
fields.forEach((id) => (el(id).oninput = render));
el("reset").onclick = () => {
  rows = sample();
  selected = 1;
  source = "Synthetic sample";
  for (const id of fields) el(id).value = el(id).defaultValue;
  render();
};
el("open").onclick = () => el("importer").showModal();
el("cancel").onclick = () => el("importer").close();
el("importer").onclose = () => {
  el("paste").value = "";
  el("file").value = "";
  el("error").textContent = "";
};
el("apply").onclick = async () => {
  const dialog = el("importer");
  const file = el("file").files[0];
  const text = el("paste").value;
  try {
    if (file && text.trim())
      throw Error("Choose either a file or pasted rows.");
    if ((file?.size ?? new Blob([text]).size) > 1000000)
      throw Error("Choose a table under 1 MB.");
    const data = file ? await file.text() : text;
    if (!dialog.open || file !== el("file").files[0]) return;
    rows = parse(data);
    source = "Imported data";
    selected = 1;
    render();
    dialog.close();
  } catch (e) {
    el("error").textContent = e.message;
  }
};
el("export").onclick = () => {
  const a = document.createElement("a");
  const rules = limits();
  a.href = URL.createObjectURL(
    new Blob([csv(segment(rows, rules), rules)], {
      type: "text/csv;charset=utf-8",
    }),
  );
  a.download = source.startsWith("Synthetic")
    ? "sample-segments.csv"
    : "segments.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
render();
