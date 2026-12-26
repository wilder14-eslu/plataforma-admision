import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { BECAS, becaCalendar } from "../lib/becas.ts";

const read = (f: string) => readFileSync(f, "utf8"), index = JSON.parse(read("public/datos/indice.json"));

test("cada examen: cantidad, claves e imágenes", () => {
  const seen = new Set<number>();
  for (const e of index) {
    const list = JSON.parse(read(`public/datos/${e.id}.json`)).preguntas;
    assert.equal(list.length, e.preguntas, e.id);
    for (const q of list) {
      const at = `${e.id}, pregunta ${q.numero}`, key = "ABCDE".indexOf(q.clave);
      assert.ok(!seen.has(q.id), at + ": id repetido"); seen.add(q.id);
      // La base solo acepta números de pregunta del 1 al 20000 (tabla favorito).
      assert.ok(q.id >= 1 && q.id <= 20000, at + ": id fuera de rango");
      assert.ok(q.claveDudosa || (q.clave.length === 1 && key >= 0 && key < e.opciones), at + ": clave");
      assert.ok(q.curso && q.tema && q.solucion, at + ": falta curso, tema o solución");
      assert.ok(q.texto || q.captura, at + ": sin enunciado");
      // Una pregunta adaptada siempre lleva texto propio y conserva el escaneo de la original.
      if (q.adaptada) assert.ok(q.texto && q.captura && !q.claveDudosa, at + ": adaptada incompleta");
      // Pregunta escrita: tantas alternativas como el examen, sin fórmulas a medio convertir ni código ejecutable.
      if (q.texto) { const all = [q.texto.e, ...q.texto.o].join(""); assert.equal(q.texto.o.length, e.opciones, at + ": alternativas"); assert.ok(q.texto.e.trim() && q.texto.o.every((o: string) => o.trim()), at + ": texto vacío"); assert.doesNotMatch(all, /\$|<script|\son\w+=/i, at + ": texto"); }
      for (const c of [q.captura, q.lectura, q.lectura?.angosta]) if (c) assert.ok(existsSync("public" + c.src.split("?")[0]), at + ": falta " + c.src);
    }
  }
});
test("becas: web oficial segura y fechas en orden", () => {
  for (const b of BECAS) {
    assert.match(b.url, /^https:\/\//, b.id); assert.match(b.checked, /^\d{4}-\d{2}-\d{2}$/, b.id);
    if (b.opens && b.closes) assert.ok(b.opens <= b.closes, b.id);
    if (b.closes) assert.match(becaCalendar(b, Date.parse(b.checked)), /BEGIN:VEVENT/);
    // Solo avisa: una fecha sin revisar no debe impedir publicar un arreglo. La web ya la oculta.
    const days = Math.floor((Date.now() - Date.parse(b.checked)) / 864e5);
    if (days > 7) console.log(`AVISO: revisa ${b.name}, van ${days} días sin confirmar sus fechas.`);
  }
});
test("cada página muestra siempre la última versión", () => {
  const list = read("next.config.ts").match(/const PAGES = \[(.*?)\]/s)![1];
  for (const d of readdirSync("app", { withFileTypes: true })) if (d.isDirectory() && existsSync(`app/${d.name}/page.tsx`)) assert.ok(list.includes(`"/${d.name}"`), `Agrega /${d.name} a PAGES en next.config.ts`);
});
test("cada tabla tiene reglas por fila", () => {
  const sql = readdirSync("migrations").map((f) => read("migrations/" + f)).join("\n").toLowerCase();
  const tables = [...sql.matchAll(/create table (?:if not exists )?(?:public\.)?(\w+)/g)].map((m) => m[1]);
  // La primera migración activa las reglas recorriendo una lista de tablas.
  const loop = [...sql.matchAll(/foreach v_tabla in array([\s\S]*?)end loop/g)].filter((m) => m[1].includes("enable row level security")).map((m) => m[1]).join();
  assert.ok(tables.length > 0);
  for (const t of tables) assert.ok(new RegExp(`alter table (?:public\\.)?${t}\\s+enable row level security`).test(sql) || loop.includes(`'${t}'`), `La tabla ${t} no tiene reglas por fila`);
});
test("no hay claves escritas en el código", () => {
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? walk(`${d}/${x.name}`) : /\.(tsx?|js|json|sql)$/.test(x.name) ? [`${d}/${x.name}`] : []));
  for (const f of ["app", "components", "lib", "server", "migrations"].flatMap(walk)) assert.doesNotMatch(read(f), /AKIA[0-9A-Z]{16}|EAA[A-Za-z0-9]{40,}|-----BEGIN [A-Z ]*PRIVATE KEY/, f);
});
