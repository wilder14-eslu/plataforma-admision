import test from "node:test";
import assert from "node:assert/strict";
import { challengeUrl, readChallenge, shareText } from "../lib/challenge.ts";
import type { Attempt, Question } from "../lib/types.ts";
import { chance, forecast, score } from "../lib/stats.ts";
import { dueReview } from "../lib/review.ts";
import { nextTopics, topicMap, topicQuestions } from "../lib/topics.ts";
import { fullExams } from "../lib/exams.ts";
import { weekStreak } from "../lib/streak.ts";
import { understand } from "../lib/daily.ts";
import { guard, scrub } from "../server/guard.ts";

const DAY = 864e5, T0 = Date.parse("2026-12-01T12:00:00Z");
const q = (id: number, tema = "Áreas", more: Partial<Question> = {}) => ({ id, numero: id, curso: "Geometría", tema, dificultad: 1, captura: { src: "", ancho: 1, alto: 1 }, lectura: null, clave: "B", claveDudosa: false, solucion: "", key: 1, options: 5, examId: "e", examName: "e", type: "UNASAM", ...more }) as Question;
const done = (at: number, ans: [number, number | null][], mode: Attempt["mode"] = "SIMULACRO"): Attempt => ({ id: String(at), at, type: "UNASAM", mode, answers: ans.map(([n, a]) => ({ n, a, s: 60 })) });
const bank = [1, 2, 3, 4].map((n) => q(n)), by = new Map(bank.map((x) => [x.id, x]));

test("puntaje UNASAM: +4, -0.5 y 0 en blanco", () => {
  const s = score(done(T0, [[1, 1], [2, 0], [3, null]]).answers, by, "UNASAM");
  assert.deepEqual([s.ok, s.bad, s.blank, s.points], [1, 1, 1, 3.5]);
});
test("una clave dudosa no cuenta", () => {
  assert.equal(score([{ n: 9, a: 1, s: 1 }], new Map([[9, q(9, "x", { claveDudosa: true })]]), "UNASAM").n, 0);
});
test("el pronóstico espera 4 simulacros y sube con mejores resultados", () => {
  const many = Array.from({ length: 20 }, (_, i) => q(i + 1)), m = new Map(many.map((x) => [x.id, x]));
  const run = (hits: number, n: number) => Array.from({ length: n }, (_, i) => done(T0 + i * DAY, many.map((x, j) => [x.id, j < hits ? 1 : 0])));
  assert.equal(forecast(run(10, 3), m, "UNASAM").ready, false);
  const low = forecast(run(6, 5), m, "UNASAM"), high = forecast(run(15, 5), m, "UNASAM");
  assert.ok(low.ready && low.p < high.p && low.lo < low.p && low.p < low.hi);
  assert.ok(chance(high, 150) > chance(low, 150));
});
test("lo fallado vuelve al día siguiente", () => {
  const h = [done(T0, [[1, 0]])];
  assert.deepEqual(dueReview(h, by, T0 + DAY / 2), []);
  assert.deepEqual(dueReview(h, by, T0 + DAY), [1]);
});
test("mapa: estados y mínimo de preguntas", () => {
  const st = (h: Attempt[], b = bank) => topicMap(b, h)[0].state;
  assert.equal(st([]), "nuevo");
  assert.equal(st([done(T0, [[1, 0], [2, 1]])]), "reforzar");
  assert.equal(st([done(T0, [[1, 1], [2, 1]])]), "bien");
  assert.equal(st([done(T0, [[1, 1], [2, 1], [3, 1]])]), "dominado");
});
test("mapa: acertar justo después de fallar no cuenta, al día siguiente sí", () => {
  const fail = done(T0, [[1, 0]]), soon = done(T0 + 36e5, [[1, 1]]), later = done(T0 + DAY, [[1, 1]]);
  assert.equal(topicMap(bank, [fail, soon])[0].ok, 0);
  assert.equal(topicMap(bank, [fail, soon, later])[0].ok, 1);
});
test("mapa: recomienda lo frecuente que se falla y practica primero lo fallado", () => {
  const b = [...bank, q(5, "Ángulos")];
  assert.equal(nextTopics(topicMap(b, [done(T0, [[5, 0]])]))[0].topic, "Áreas");
  assert.deepEqual(topicQuestions({ course: "Geometría", topic: "Áreas" }, bank, [done(T0, [[1, 1], [3, 0]])], 2), [3, 2]);
});
test("el bot entiende respuestas comunes", () => {
  assert.deepEqual(understand("me salió la b", 5), { kind: "answer", a: 1 });
  assert.equal(understand("no pude", 5).kind, "fail");
  assert.equal(understand("una pista", 5).kind, "hint");
});
test("el tutor bloquea trampas y quita datos personales", () => {
  assert.equal(guard("cómo se resuelve una regla de tres"), null);
  assert.equal(guard("quiero suicidarme"), "crisis");
  assert.doesNotMatch(scrub("soy ana@correo.pe, 987654321"), /ana@|987654321/);
});
test("racha: semanas seguidas, y la semana en curso no la rompe", () => {
  const lunes = +new Date(2026, 11, 21, 10), at = (d: number) => done(lunes + d * DAY, [[1, 1]]);
  assert.deepEqual(weekStreak([], lunes), { weeks: 0, thisWeek: false });
  assert.deepEqual(weekStreak([at(-14), at(-7), at(-1)], lunes), { weeks: 2, thisWeek: false });
  assert.deepEqual(weekStreak([at(-14), at(-7), at(6)], lunes + 6 * DAY), { weeks: 3, thisWeek: true });
  assert.deepEqual(weekStreak([at(-14)], lunes), { weeks: 0, thisWeek: false });
});
test("el examen completo solo usa exámenes con todas sus preguntas", () => {
  const list = [...Array.from({ length: 80 }, (_, i) => q(i + 1, "x", { examId: "nuevo" })), ...Array.from({ length: 85 }, (_, i) => q(i + 201, "x", { examId: "antiguo" }))];
  assert.deepEqual(fullExams(list, "UNASAM"), ["nuevo"]);
});
test("los ejercicios de práctica no entran en simulacros ni cambian el peso de los temas", async () => {
  const { DRILLS, fullExams, real, refOf } = await import("../lib/exams.ts"), { topicMap } = await import("../lib/topics.ts");
  const q = (id: number, examId: string) => ({ id, numero: id, curso: "Álgebra", tema: "Radicales", examId, examName: "X", key: 0, options: 4, claveDudosa: false }) as never;
  const list = [q(1, "unasam-2026-i"), q(2, DRILLS), q(3, DRILLS)], t = topicMap(list, [])[0];
  assert.equal(real(list).length, 1); assert.equal(t.total, 3); assert.equal(t.exam, 1); assert.equal(t.weight, 0.5);
  assert.deepEqual(fullExams(list, "UNASAM"), []); assert.match(refOf(list[1]), /^Ejercicio de práctica 2/);
});

test("reto: el enlace conserva las preguntas y rechaza lo editado", () => {
  const c = { type: "UNASAM" as const, ids: [2005, 19209, 13001], ok: 2 }, url = challengeUrl(c);
  assert.deepEqual(readChallenge(new URL(url).search), c);
  for (const x of ["", "?reto=u9-1jp", "?reto=x2-1jp", "?reto=u1-<script>", "?reto=u1-" + Array(21).fill("1jp").join(".")]) assert.equal(readChallenge(x), null, x);
  const many = { id: "x", at: 0, type: "UNASAM", mode: "SIMULACRO", answers: Array.from({ length: 80 }, (_, i) => ({ n: i + 1, a: 0, s: 1 })) } as never;
  assert.ok(shareText(many, 40).endsWith("/probar"));
});
