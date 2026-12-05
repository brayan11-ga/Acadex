const elapsedSeconds = 18 * 60 + 42;
const limitSeconds = 25 * 60;

export const TimeDemo = () => (
  <div className="solution-demo solution-demo--time">
    <p className="solution-demo__heading">Cronómetro <span>En pausa</span></p>
    <div className="solution-demo__timer">
      <svg viewBox="0 0 72 72" width="70" height="70" fill="none" aria-hidden="true">
        <path className="solution-demo__clock" d="M25 5h22v6H25zM33 11h6v8h-6zM18 19h36v6h7v8h6v23h-6v7h-8v5H19v-5h-8v-7H5V33h6v-8h7z" />
        <path d="M35 28v18h15M17 42h5M50 42h5" stroke="currentColor" strokeWidth="4" />
      </svg>
      <div>
        <strong>18:42</strong>
        <span>Redactar el informe</span>
      </div>
    </div>
    <progress aria-label="Tiempo registrado respecto al límite de 25 minutos" value={elapsedSeconds} max={limitSeconds} />
    <p className="solution-demo__note">Límite de la sesión <strong>25 min</strong></p>
  </div>
);
