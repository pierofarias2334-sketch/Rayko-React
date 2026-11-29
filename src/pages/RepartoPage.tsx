import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { actualizarPedido, obtenerPedidos } from '../services/pedidosApi';
import { EstadoPedido, Pedido } from '../types/pedido';

export function RepartoPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [codigo, setCodigo] = useState('');
  const [estado, setEstado] = useState<EstadoPedido>(EstadoPedido.ENTREGADO);
  const [mensaje, setMensaje] = useState('');

  async function cargarPedidos() {
    try {
      const data = await obtenerPedidos();
      setPedidos(data);
    } catch (err: unknown) {
      setMensaje(err instanceof Error ? err.message : 'Error al cargar pedidos.');
    }
  }

  useEffect(() => {
    void cargarPedidos();
  }, []);

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensaje('');
    try {
      const actualizado = await actualizarPedido(codigo, estado);
      setPedidos((prev) =>
        prev.map((p) => (p.codigo === actualizado.codigo ? actualizado : p))
      );
      setMensaje(`Pedido ${actualizado.codigo} marcado como "${actualizado.estado}".`);
      setCodigo('');
    } catch (err: unknown) {
      setMensaje(err instanceof Error ? err.message : 'Error al actualizar pedido.');
    }
  }

  const pedidosEnRuta = pedidos.filter((p) => p.estado === EstadoPedido.RUTA);

  return (
    <main>
      <div className="contenedor panel">
        <aside className="menu-lateral">
          <h2><i className="fa-solid fa-motorcycle"></i> Repartidor</h2>
          <nav>
            <ul>
              <li><Link to="/despacho">Despacho</Link></li>
              <li><Link to="/reparto">Reparto</Link></li>
              <li><Link to="/">Cerrar sesión</Link></li>
            </ul>
          </nav>
        </aside>
        <section>
          <h1>Panel de reparto</h1>
          <br />
          <form className="formulario" onSubmit={manejarEnvio}>
            <fieldset>
              <legend>Confirmar entrega</legend>
              <div className="fila">
                <div className="campo">
                  <label htmlFor="cod">Código de producto</label>
                  <input
                    type="text"
                    id="cod"
                    name="cod"
                    placeholder="CP-10231"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    required
                  />
                </div>
                <div className="campo">
                  <label htmlFor="est">Nuevo estado</label>
                  <select
                    id="est"
                    name="est"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoPedido)}
                  >
                    <option value={EstadoPedido.ENTREGADO}>Entregado</option>
                  </select>
                </div>
              </div>
              <button className="boton morado" type="submit">Actualizar</button>
              {mensaje && <p style={{ marginTop: '10px' }}>{mensaje}</p>}
            </fieldset>
          </form>

          <div className="tabla">
            <table>
              <caption>Pedidos asignados a mi ruta</caption>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente</th>
                  <th>Distrito</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {pedidosEnRuta.map((pedido) => (
                  <tr key={pedido.codigo}>
                    <td>{pedido.codigo}</td>
                    <td>{pedido.cliente}</td>
                    <td>{pedido.distrito}</td>
                    <td>
                      <span className="estado ruta">{pedido.estado}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3}>Total de pedidos</td>
                  <td>{pedidosEnRuta.length}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
