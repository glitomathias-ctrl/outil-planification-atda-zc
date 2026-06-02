export default function Topbar({ title, subtitle, syncLabel = 'Base prete pour Google Sheets' }) {
  return (
    <header className="topbar-premium">
      <div className="brand-logo">ATDA</div>
      <div className="brand-text">
        <h1>{title}</h1>
        <p>{subtitle} - Plateforme web/mobile premium</p>
      </div>
      <div className="status-pill">{syncLabel}</div>
    </header>
  );
}
