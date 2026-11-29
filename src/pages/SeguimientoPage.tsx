import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { obtenerPedidos } from '../services/pedidosApi';
import { EstadoPedido, Pedido } from '../types/pedido';

function claseEstado(estado: EstadoPedido): string {
  if (estado === EstadoPedido.ALMACEN) return 'almacen';
  if (estado === EstadoPedido.RUTA) return 'ruta';
  return 'entregado';
}

export function SeguimientoPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const codigoUrl = searchParams.get('codigo') ?? '';
  const [busqueda, setBusqueda] = useState(codigoUrl);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setBusqueda(codigoUrl);
    let activo = true;
    obtenerPedidos(codigoUrl)
      .then((data) => {
        if (activo) {
          setPedidos(data);
          setError('');
        }
      })
      .catch((err: unknown) => {
        if (activo) {
          setError(err instanceof Error ? err.message : 'Error al consultar pedidos.');
        }
      });
    return () => {
      activo = false;
    };
  }, [codigoUrl]);

  function manejarBusqueda(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const limpio = busqueda.trim();
    if (limpio) {
      setSearchParams({ codigo: limpio });
    } else {
      setSearchParams({});
    }
  }

  return (
    <main>
      <div className="contenedor">
        <h1>Seguimiento de producto</h1>
        <p>Así verá el cliente cada estado de su envío.</p>
        <br />
        <form className="buscador" onSubmit={manejarBusqueda}>
          <input
            type="text"
            name="codigo"
            placeholder="Ej: CP-10231"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            required
          />
          <button className="boton morado" type="submit">
            <i className="fa-solid fa-magnifying-glass"></i> Buscar
          </button>
        </form>
        <br />

        {error && <p>{error}</p>}

        {!error && pedidos.length === 0 && (
          <p>
            No se encontró ningún pedido con ese código.{' '}
            {codigoUrl && (
              <button
                type="button"
                className="boton"
                onClick={() => {
                  setBusqueda('');
                  setSearchParams({});
                }}
              >
                Ver todos
              </button>
            )}
          </p>
        )}

        <div className="tarjetas">
          {pedidos.map((pedido) => {
            const clase = claseEstado(pedido.estado);
            const esAlmacen = pedido.estado === EstadoPedido.ALMACEN;
            const esRuta = pedido.estado === EstadoPedido.RUTA;
            const esEntregado = pedido.estado === EstadoPedido.ENTREGADO;

            return (
              <article key={pedido.codigo} className={`tarjeta ${clase}`}>
                <h3>Código {pedido.codigo}</h3>
                <span className={`estado ${clase}`}>{pedido.estado}</span>
                <ol className="linea">
                  <li className={`hecho ${esAlmacen ? 'actual' : ''}`}>
                    <i className="fa-solid fa-warehouse"></i>
                    <br />
                    En almacén
                  </li>
                  <li className={`${esRuta || esEntregado ? 'hecho' : ''} ${esRuta ? 'actual' : ''}`}>
                    <i className="fa-solid fa-truck-fast"></i>
                    <br />
                    En ruta
                  </li>
                  <li className={`${esEntregado ? 'hecho actual' : ''}`}>
                    <i className="fa-solid fa-circle-check"></i>
                    <br />
                    Entregado
                  </li>
                </ol>
                <p><strong>Producto:</strong> {pedido.producto}</p>
                <p><strong>Destino:</strong> {pedido.destino}</p>
                <p><strong>Actualizado:</strong> {pedido.actualizado}</p>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
