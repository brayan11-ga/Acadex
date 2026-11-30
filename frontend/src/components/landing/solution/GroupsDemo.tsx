const members = [
  { initials: 'AM', name: 'Ana Mora', role: 'Líder' },
  { initials: 'LC', name: 'Luis Cruz', role: 'Miembro' },
  { initials: 'JR', name: 'Julia Ruiz', role: 'Miembro' },
] as const;

export const GroupsDemo = () => (
  <div className="solution-demo">
    <p className="solution-demo__heading">Proyecto de clase <span>3 integrantes</span></p>
    <ul className="solution-demo__rows" aria-label="Integrantes del proyecto">
      {members.map(({ initials, name, role }) => (
        <li key={name} className="solution-demo__row">
          <span className="solution-demo__member"><i aria-hidden="true">{initials}</i><strong>{name}</strong></span>
          <span className="solution-demo__state" data-tone={role === 'Líder' ? 'active' : 'pending'}>{role}</span>
        </li>
      ))}
    </ul>
  </div>
);
