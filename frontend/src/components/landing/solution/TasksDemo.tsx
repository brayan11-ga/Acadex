const tasks = [
  { title: 'Buscar fuentes', date: '12 nov.', priority: 'Media', status: 'Completada', tone: 'done' },
  { title: 'Redactar el informe', date: '15 nov.', priority: 'Alta', status: 'En progreso', tone: 'active' },
  { title: 'Preparar entrega', date: '18 nov.', priority: 'Media', status: 'Pendiente', tone: 'pending' },
] as const;

export const TasksDemo = () => (
  <div className="solution-demo">
    <p className="solution-demo__heading">Tareas del proyecto</p>
    <ul className="solution-demo__rows" aria-label="Tareas del proyecto">
      {tasks.map(({ title, date, priority, status, tone }) => (
        <li key={title} className="solution-demo__row">
          <span><strong>{title}</strong><small>{date} · Prioridad {priority.toLowerCase()}</small></span>
          <span className="solution-demo__state" data-tone={tone}>{status}</span>
        </li>
      ))}
    </ul>
  </div>
);
