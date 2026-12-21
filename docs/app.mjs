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
const presets = document.querySelectorAll("[data-days]");
const number = (n) => n.toLocaleString("en-IE");
const buttons = segment(rows, limits()).map((group, i) => {
  const button = document.createElement("button");
  button.innerHTML = "<span></span><b></b><span></span>";
  button.firstChild.textContent = group.name;
  button.onclick = () => {
    selected = i;
    render();
  };
  el("mix").append(button);
  const arc = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  for (const [key, value] of Object.entries({cx:60, cy:60, r:50, pathLength:100}))
    arc.setAttribute(key, value);
  el("ring").append(arc);
  return button;
});

function render() {
  const rules = limits();
  for (const id of fields) {
    const value = rules[id];
    const label = id === "spend" ? "€" + number(value) :
      id === "days" ? value + (value === 1 ? " day" : " days") : value;
    el(id + "Val").textContent = label;
    el(id).setAttribute("aria-valuetext", label);
    el(id).style.setProperty("--fill", 100 * (value - el(id).min) / (el(id).max - el(id).min) + "%");
  }
  for (const preset of presets)
    preset.setAttribute("aria-pressed", String(+preset.dataset.days === rules.days));
  el("source").textContent = source + " · " + number(rows.length) + (rows.length === 1 ? " buyer" : " buyers");

  const groups = segment(rows, rules);
  let offset = 0;
  groups.forEach((g, i) => {
    const share = 100 * g.count / rows.length;
    const button = buttons[i];
    button.setAttribute("aria-pressed", String(i === selected));
    button.children[1].textContent = number(g.count);
    button.lastChild.textContent = share.toFixed(1) + "%";
    const arc = el("ring").children[i];
    arc.classList.toggle("chosen", i === selected);
    arc.style.strokeDasharray = share + " " + (100 - share);
    arc.style.strokeDashoffset = -offset;
    offset += share;
  });

  const g = groups[selected];
  el("share").textContent = buttons[selected].lastChild.textContent;
  el("audience").textContent = g.name;
  el("summary").textContent = g.name + " · " + number(g.count);
  const recent = selected % 2 === 0;
  const timing = recent ? "Last purchase within " : "Last purchase more than ";
  const criteria = selected < 2 ? "Meets both minimums." : "Below one or both minimums.";
  el("query").textContent = timing + rules.days + (rules.days === 1 ? " day" : " days") + (recent ? ". " : " ago. ") + criteria;
  el("buyers").textContent = number(g.count);
  el("past").textContent = euro(g.cents / 100);
  el("average").textContent = g.count ? euro(g.cents / (100 * g.count)) : "—";

  const otherDays = rules.days === 60 ? 90 : 60;
  const other = segment(rows, { ...rules, days: otherDays })[selected].count;
  const delta = other - g.count;
  const change = delta ? number(Math.abs(delta)) + (delta > 0 ? " more" : " fewer") : "no change";
  el("compare").textContent = "With a " + otherDays + "-day window, this group would have " +
    number(other) + (other === 1 ? " buyer" : " buyers") + " (" + change + ").";
  el("idea").textContent = g.count ? g.idea : "No buyers match. Adjust the rules or choose another segment.";
}
for (const preset of presets) {
  preset.onclick = () => {
    el("days").value = preset.dataset.days;
    render();
  };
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
