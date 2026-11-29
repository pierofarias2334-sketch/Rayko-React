import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { actualizarPedido, obtenerPedidos } from '../services/pedidosApi';
import { EstadoPedido, Pedido } from '../types/pedido';

function claseEstado(estado: EstadoPedido): string {
  if (estado === EstadoPedido.ALMACEN) return 'almacen';
  if (estado === EstadoPedido.RUTA) return 'ruta';
  return 'entregado';
}

export function DespachoPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [codigo, setCodigo] = useState('');
  const [fecha, setFecha] = useState('');
  const [estado, setEstado] = useState<EstadoPedido>(EstadoPedido.ALMACEN);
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
      const actualizado = await actualizarPedido(codigo, estado, fecha);
      setPedidos((prev) =>
        prev.map((p) => (p.codigo === actualizado.codigo ? actualizado : p))
      );
      setMensaje(`Pedido ${actualizado.codigo} actualizado a "${actualizado.estado}".`);
      setCodigo('');
    } catch (err: unknown) {
      setMensaje(err instanceof Error ? err.message : 'Error al actualizar pedido.');
    }
  }

  return (
    <main>
      <div className="contenedor panel">
        <aside className="menu-lateral">
          <h2><i className="fa-solid fa-boxes-packing"></i> Despachador</h2>
          <nav>
            <ul>
              <li><Link to="/despacho">Despacho</Link></li>
              <li><Link to="/reparto">Reparto</Link></li>
              <li><Link to="/">Cerrar sesión</Link></li>
            </ul>
          </nav>
        </aside>
        <section>
          <h1>Panel de despacho</h1>
          <br />
          <form className="formulario" onSubmit={manejarEnvio}>
            <fieldset>
              <legend>Registro de pedidos despachados</legend>
              <div className="fila fila-unica">
                <div className="campo">
                  <label htmlFor="cod">Código de pedido</label>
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
              </div>
              <div className="fila">
                <div className="campo">
                  <label htmlFor="fec">Fecha de estado</label>
                  <input
                    type="date"
                    id="fec"
                    name="fec"
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                  />
                </div>
                <div className="campo">
                  <label htmlFor="est">Estado del pedido</label>
                  <select
                    id="est"
                    name="est"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoPedido)}
                  >
                    <option value={EstadoPedido.ALMACEN}>En almacén</option>
                    <option value={EstadoPedido.RUTA}>En ruta</option>
                  </select>
                </div>
              </div>
              <button className="boton morado" type="submit">Actualizar</button>
              {mensaje && <p style={{ marginTop: '10px' }}>{mensaje}</p>}
            </fieldset>
          </form>

          <div className="tabla">
            <table>
              <caption>Pedidos en gestión</caption>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Cliente</th>
                  <th>Distrito</th>
                  <th>Estado</th>
                  <th>Fecha de estado</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido) => (
                  <tr key={pedido.codigo}>
                    <td>{pedido.codigo}</td>
                    <td>{pedido.cliente}</td>
                    <td>{pedido.distrito}</td>
                    <td>
                      <span className={`estado ${claseEstado(pedido.estado)}`}>
                        {pedido.estado}
                      </span>
                    </td>
                    <td>{pedido.fechaEstado}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4}>Total de pedidos</td>
                  <td>{pedidos.length}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
