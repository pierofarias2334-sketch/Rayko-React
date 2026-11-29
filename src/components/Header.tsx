import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';

export function Header() {
  const [oscuro, setOscuro] = useState<boolean>(() => {
    return localStorage.getItem('tema') === 'oscuro';
  });

  useEffect(() => {
    if (oscuro) {
      document.body.classList.add('oscuro');
    } else {
      document.body.classList.remove('oscuro');
    }
    localStorage.setItem('tema', oscuro ? 'oscuro' : 'claro');
  }, [oscuro]);

  return (
    <header>
      <div className="contenedor">
        <NavLink className="logo" to="/">
          <i className="fa-solid fa-shield-halved"></i> Rayko Courier
        </NavLink>
        <nav>
          <ul>
            <li>
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'activo' : '')}>
                Inicio
              </NavLink>
            </li>
            <li>
              <NavLink to="/seguimiento" className={({ isActive }) => (isActive ? 'activo' : '')}>
                Seguimiento
              </NavLink>
            </li>
            <li>
              <NavLink to="/despacho" className={({ isActive }) => (isActive ? 'activo' : '')}>
                Ingresar
              </NavLink>
            </li>
            <li>
              <button
                className="btn-tema"
                id="btnTema"
                type="button"
                aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
                onClick={() => setOscuro((prev) => !prev)}
              >
                <i className={oscuro ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}></i>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
