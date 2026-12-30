import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import WeekUnit from './WeekUnit';
import { useStudyPlan } from './useStudyPlan';

const groupByWeek = (items) => items.reduce((weeks, item) => {
  (weeks[item.semana] ??= []).push(item);
  return weeks;
}, {});

export default function Camino() {
  const { loading, plan, error } = useStudyPlan();
  const [toggled, setToggled] = useState({});
  const navigate = useNavigate();

  if (loading) return <main className="page camino"><p>Cargando tu ruta.</p></main>;
  if (error) return <main className="page camino"><div className="acceso-error">{error}</div><Link to="/app/entrar">Entrar</Link></main>;
  if (!plan) return <main className="page camino"><p>Todav&iacute;a no tienes un plan.</p><Link className="primary-button" to="/app/onboarding">Armar mi plan</Link></main>;

  const next = plan.items.find((item) => !item.completado);
  return (
    <main className="page camino">
      <h1>{plan.titulo}</h1>
      <div className="trail">
        {Object.entries(groupByWeek(plan.items)).map(([week, items]) => {
          const open = toggled[week] ?? Number(week) === Number(next?.semana);
          return (
            <WeekUnit key={week} week={week} items={items} nextId={next?.id} open={open}
              onToggle={() => setToggled({ ...toggled, [week]: !open })}
              onOpen={(item) => navigate(`/app/sesion/${item.nodo_id}`)} />
          );
        })}
      </div>
    </main>
  );
}
