import test from "node:test";
import assert from "node:assert/strict";
import { csv, sample, parse, segment } from "../docs/model.mjs";
const limits = { days: 60, orders: 4, spend: 200 };
test("quoted, reordered fields and decimal commas", () => {
  assert.deepEqual(parse('spend;days;orders\n"250,30";61;5'), [
    { days: 61, orders: 5, cents: 25030 },
  ]);
  assert.deepEqual(parse("days\torders\tspend\n0\t1\t1.20"), [
    { days: 0, orders: 1, cents: 120 },
  ]);
});
test("rejects extra personal fields and malformed numbers", () => {
  for (const data of [
    "id,days,orders,spend\n1,2,3,4",
    "days,orders,spend\n-1,2,3",
    "days,orders,spend\n0,0,20",
    "days,orders,spend\n1,2,",
    "days,orders,spend\n1,2,3,4",
  ])
    assert.throws(() => parse(data));
});
test("exact boundaries and both regular criteria", () => {
  const data = parse(
    "days,orders,spend\n60,4,200\n61,5,320.50\n1,3,250\n90,7,199.99",
  );
  const groups = segment(data, limits);
  assert.deepEqual(
    groups.map((g) => g.count),
    [1, 1, 1, 1],
  );
  assert.equal(
    csv(groups, limits).split("\r\n")[2],
    "Lapsed regulars,1,5,320.50,60,4,200",
  );
});
test("sample buyers and cents reconcile", () => {
  const rows = sample(),
    groups = segment(rows, limits);
  assert.equal(
    groups.reduce((a, g) => a + g.count, 0),
    480,
  );
  assert.equal(
    groups.reduce((a, g) => a + g.cents, 0),
    rows.reduce((a, r) => a + r.cents, 0),
  );
});
