import { clean } from "../lib/faq.ts";
/** Filtros que actúan antes de la IA. No son infalibles: el modelo tiene además sus propias reglas. */
const CRISIS = /\b(suicid\w*|matarme|quitarme la vida|no quiero (seguir |ya )?vivir( mas)?(?=$|[.,;!?]| ya\b| asi\b)|ya no quiero vivir|me quiero matar|quiero desaparecer|quiero morir\w*|me quiero morir|hacerme dano|autolesion\w*|cortarme|me (pegan?|golpean?|maltratan?|violo|violaron|acosan?|abusan?)|abusan de mi)\b/;
const ADULT = /\b(porno\w*|sexo oral|sexo anal|masturb\w*|desnud(os|as|a|o)\b.*\b(foto|imagen|video)\w*|xvideos|onlyfans|orgasm\w*|como (fabricar|hacer|armar) (una )?(bomba|arma|pistola|explosivo)\w*|comprar (droga|cocaina|marihuana)\w*)\b/;
const CHEAT = /\b(comprar (el|un) examen|filtrad[oa]s?|suplanta\w*|copiar(me)? en el examen|plagi\w* en el examen)\b/;
export type Block = "crisis" | "adult" | "cheat" | null;
export function guard(text: string): Block { const q = clean(text); return CRISIS.test(q) ? "crisis" : ADULT.test(q) ? "adult" : CHEAT.test(q) ? "cheat" : null; }
/** Quita celular, DNI y correo antes de enviar la pregunta. */
export const scrub = (t: string) => t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[correo]").replace(/(?<![\d.,])(?:\+?51[\s-]?)?9\d{2}[\s-]?\d{3}[\s-]?\d{3}(?![\d.,])/g, "[celular]").replace(/\b(dni)\D{0,5}\d{8}\b/gi, "$1 [número]");
export const SAY = {
  crisis: "Lo que cuentas es importante, y no tienes que pasarlo a solas. Habla hoy con un adulto de confianza: tu mamá, tu papá, un familiar o un profesor. En Perú puedes llamar gratis a la Línea 113, opción 5, de salud mental. Si hay violencia, llama a la Línea 100. Si estás en peligro ahora, llama al 105.",
  adult: "Solo puedo ayudarte con tus cursos y con tu preparación para la admisión.",
  cheat: "No puedo ayudar con eso. Sí puedo ayudarte a prepararte: dime qué tema te cuesta más.",
};
