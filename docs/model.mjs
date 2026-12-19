// One customer per row. No identifiers are needed or retained.
export function sample() {
  let seed = 127;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 480 }, () => {
    const days = Math.floor(random() ** 1.6 * 181);
    const orders = 1 + Math.floor(random() ** 2 * 12);
    return {
      days,
      orders,
      cents: orders * (1200 + Math.floor(random() * 7200)),
    };
  });
}

export function parse(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2 || lines.length > 10001)
    throw Error("Include a header and 1–10,000 customer rows.");
  const delimiter = ["\t", ";", ","].find((d) => lines[0].includes(d));
  const fields = (line) =>
    line.split(delimiter).map((s) =>
      s
        .trim()
        .replace(/^"([^"]*)"$/, "$1")
        .trim(),
    );
  const headers = fields(lines[0]).map((s) => s.toLowerCase());
  const indices = ["days", "orders", "spend"].map((key) =>
    headers.indexOf(key),
  );
  if (!delimiter || headers.length !== 3 || indices.includes(-1))
    throw Error(
      "Use only days, orders and spend as column headers. Leave out names and IDs.",
    );
  return lines.slice(1).map((line, i) => {
    const values = fields(line);
    const [days, orders, spend] = indices.map((j) => values[j] || "");
    if (
      values.length !== 3 ||
      !/^\d{1,5}$/.test(days) ||
      !/^\d{1,6}$/.test(orders) ||
      +orders < 1 ||
      !/^\d{1,8}([.,]\d{1,2})?$/.test(spend)
    )
      throw Error(
        "Check row " +
          (i + 2) +
          ". Use whole days, at least one order and non-negative spend with up to two decimals. Omit thousands separators.",
      );
    return {
      days: +days,
      orders: +orders,
      cents: Math.round(Number(spend.replace(",", ".")) * 100),
    };
  });
}

export const groups = [
  [
    "Active regulars",
    "Test a referral invitation against a holdout group. Compare repeat orders.",
  ],
  [
    "Lapsed regulars",
    "Test a reminder before offering a discount. Track returning buyers and margin.",
  ],
  [
    "Recent buyers",
    "Test a follow-up based on the last purchase. Measure the next order rate.",
  ],
  [
    "Other inactive buyers",
    "Check past engagement and contact permissions before a small reactivation test.",
  ],
];

export function segment(rows, limits) {
  const totals = groups.map(([name, idea]) => ({
    name,
    idea,
    count: 0,
    cents: 0,
    orders: 0,
  }));
  for (const row of rows) {
    const regular =
      row.orders >= limits.orders && row.cents >= limits.spend * 100;
    const index = (regular ? 0 : 2) + Number(row.days > limits.days);
    const group = totals[index];
    group.count++;
    group.cents += row.cents;
    group.orders += row.orders;
  }
  return totals;
}

export function csv(totals, limits) {
  return [
    "Segment,Customers,Orders,Spend EUR,Active days,Min orders,Min spend EUR",
    ...totals.map((g) =>
      [
        g.name,
        g.count,
        g.orders,
        (g.cents / 100).toFixed(2),
        limits.days,
        limits.orders,
        limits.spend,
      ].join(","),
    ),
  ].join("\r\n");
}
