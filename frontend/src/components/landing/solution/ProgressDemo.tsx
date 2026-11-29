const activity = [
  { label: 'Lun', count: 1 }, { label: 'Mar', count: 0 }, { label: 'Mié', count: 2 },
  { label: 'Jue', count: 1 }, { label: 'Vie', count: 2 }, { label: 'Sáb', count: 0 }, { label: 'Dom', count: 0 },
] as const;

const goal = 8;
const completed = activity.reduce((total, day) => total + day.count, 0);

export const ProgressDemo = () => (
  <div className="solution-demo solution-demo--progress">
    <p className="solution-demo__heading">Meta semanal <span>{completed} de {goal} completadas</span></p>
    <div className="solution-demo__progress">
      <strong>{completed / goal * 100}%</strong>
      <progress aria-label="Progreso de la meta semanal" value={completed} max={goal} />
    </div>
    <ul className="solution-demo__chart" aria-label="Tareas completadas por día">
      {activity.map(({ label, count }) => (
        <li key={label}>
          <span className="solution-demo__day-bars" data-count={count} aria-hidden="true" />
          <span>{label}<span className="solution-demo__sr"> {count} tareas</span></span>
        </li>
      ))}
    </ul>
  </div>
);
