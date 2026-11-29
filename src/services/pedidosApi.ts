import { EstadoPedido, Pedido } from '../types/pedido';

export async function obtenerPedidos(codigo?: string): Promise<Pedido[]> {
  const query = codigo && codigo.trim() ? `?codigo=${encodeURIComponent(codigo.trim())}` : '';
  const response = await fetch(`/api/pedidos${query}`);
  if (!response.ok) {
    throw new Error('Error al cargar los pedidos.');
  }
  return (await response.json()) as Pedido[];
}

export async function actualizarPedido(
  codigo: string,
  estado: EstadoPedido,
  fechaEstado?: string
): Promise<Pedido> {
  const response = await fetch(`/api/pedidos/${encodeURIComponent(codigo.trim())}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado, fechaEstado }),
  });

  const data = (await response.json()) as Pedido & { error?: string };
  if (!response.ok) {
    throw new Error(data.error ?? 'No se pudo actualizar el pedido.');
  }
  return data;
}
