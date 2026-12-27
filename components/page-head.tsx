import { Climb } from "./climb";
import { ALL } from "./nav";

/** Encabezado de un apartado, con el mismo paisaje de la portada.
 *  `fact` muestra un dato del alumno. Si trae `of`, el camino se marca en esa proporción hasta la cima; `share` hace lo mismo sin mostrar el dato. */
export function PageHead({ at, title, lead, fact, share, children }: { at: string; title: string; lead?: React.ReactNode; fact?: { n: number; of?: number; text: string } | null; share?: number; children?: React.ReactNode }) {
  const part = share ?? (fact?.of ? fact.n / fact.of : 1), lit = part <= 0 ? 0 : Math.max(1, Math.min(8, Math.round(part * 8)));
  return <header className="ph"><Climb lit={lit} icon={ALL.find(([h]) => h === at)?.[2]} />
    <h1>{title}</h1>{lead && <p className="lead">{lead}</p>}
    {fact && <p className="fact"><b>{fact.n}</b>{fact.of !== undefined && <span> de {fact.of}</span>} {fact.text}</p>}
    {children}</header>;
}
