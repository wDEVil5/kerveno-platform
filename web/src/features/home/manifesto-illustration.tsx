import Image from "next/image";
import "./manifesto-illustration.css";

const TASKS = [
  ["Organizar pedidos", "Atención", true],
  ["Sincronizar inventario", "Operaciones", true],
  ["Coordinar entregas", "Despacho", false],
] as const;

export function ManifestoIllustration() {
  return (
    <div
      role="img"
      aria-label="Ilustración de una solicitud que se convierte en un plan de trabajo con tareas, responsables y estados claros."
      className="manifesto-visual-illustration"
    >
      <div aria-hidden="true" className="manifesto-visual-scene">
        <div className="manifesto-visual-request">
          <span className="manifesto-visual-brandBadge">
            <Image src="/home/isotipo.svg" width={64} height={68} alt="" className="manifesto-visual-mark" />
          </span>
          <div className="manifesto-visual-windowHeader">
            Solicitud del equipo
          </div>
          <div className="manifesto-visual-requestBody">
            <p className="manifesto-visual-requestTitle">Todo empieza con<br />algo que mejorar.</p>
            <p className="manifesto-visual-requestText">Conectar los pedidos<br />con el inventario.</p>
            <div className="manifesto-visual-documentLines">
              <span /><span /><span />
            </div>
          </div>
        </div>

        <div className="manifesto-visual-workspace">
          <div className="manifesto-visual-windowHeader">
            Plan de trabajo
          </div>
          <div className="manifesto-visual-workspaceBody">
            <p className="manifesto-visual-workspaceTitle">Cada cosa,<br />en su lugar.</p>
            <div className="manifesto-visual-tasks">
              {TASKS.map(([title, team, done]) => (
                <div key={title} className="manifesto-visual-task">
                  <span className={done ? "manifesto-visual-done" : "manifesto-visual-pending"}>
                    {done && <span className="manifesto-visual-check" />}
                  </span>
                  <div>
                    <p className="manifesto-visual-taskTitle">{title}</p>
                    <p className="manifesto-visual-team">{team}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
