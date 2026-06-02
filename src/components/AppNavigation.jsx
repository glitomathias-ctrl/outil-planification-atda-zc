export default function AppNavigation({ items, activePage, onNavigate }) {
  return (
    <>
      <aside className="side-nav" aria-label="Navigation principale">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`side-nav__item ${activePage === item.id ? 'is-active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </button>
        ))}
      </aside>

      <nav className="mobile-nav" aria-label="Navigation mobile">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav__item ${activePage === item.id ? 'is-active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <item.icon size={19} />
            <span>{item.mobileLabel || item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
