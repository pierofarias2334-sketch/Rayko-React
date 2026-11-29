export enum EstadoPedido {
  ALMACEN = 'En almacén',
  RUTA = 'En ruta',
  ENTREGADO = 'Entregado',
}

export interface Pedido {
  codigo: string;
  cliente: string;
  distrito: string;
  producto: string;
  destino: string;
  estado: EstadoPedido;
  fechaEstado: string;
  actualizado: string;
}
