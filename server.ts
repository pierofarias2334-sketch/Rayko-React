import express, { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type EstadoPedido = 'En almacén' | 'En ruta' | 'Entregado';

interface Pedido {
  codigo: string;
  cliente: string;
  distrito: string;
  producto: string;
  destino: string;
  estado: EstadoPedido;
  fechaEstado: string;
  actualizado: string;
}

const ESTADOS_VALIDOS: EstadoPedido[] = ['En almacén', 'En ruta', 'Entregado'];
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'pedidos.json');

const PEDIDOS_INICIALES: Pedido[] = [
  {
    codigo: 'CP-10231',
    cliente: 'Carlos Mendoza',
    distrito: 'Miraflores',
    producto: 'Audífonos Bluetooth',
    destino: 'Miraflores, Lima',
    estado: 'En almacén',
    fechaEstado: '10/10/2026',
    actualizado: '10/10/2026 - 08:30',
  },
  {
    codigo: 'CP-10232',
    cliente: 'Lucía Torres',
    distrito: 'San Borja',
    producto: 'Zapatillas running',
    destino: 'San Borja, Lima',
    estado: 'En ruta',
    fechaEstado: '13/10/2026',
    actualizado: '10/10/2026 - 10:15',
  },
  {
    codigo: 'CP-10233',
    cliente: 'Jorge Ramos',
    distrito: 'Surco',
    producto: 'Cafetera eléctrica',
    destino: 'Surco, Lima',
    estado: 'Entregado',
    fechaEstado: '12/10/2026',
    actualizado: '10/10/2026 - 12:40',
  },
  {
    codigo: 'CP-10234',
    cliente: 'Ana Quispe',
    distrito: 'La Molina',
    producto: 'Paquete estándar',
    destino: 'La Molina, Lima',
    estado: 'En almacén',
    fechaEstado: '10/10/2026',
    actualizado: '10/10/2026 - 09:00',
  },
  {
    codigo: 'CP-10235',
    cliente: 'Pedro Salas',
    distrito: 'Barranco',
    producto: 'Paquete estándar',
    destino: 'Barranco, Lima',
    estado: 'En ruta',
    fechaEstado: '13/10/2026',
    actualizado: '13/10/2026 - 11:20',
  },
];

async function leerPedidos(): Promise<Pedido[]> {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Pedido[]) : [];
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(PEDIDOS_INICIALES, null, 2), 'utf-8');
    return PEDIDOS_INICIALES;
  }
}

async function guardarPedidos(pedidos: Pedido[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(pedidos, null, 2), 'utf-8');
}

function formatearFecha(input?: string): string {
  if (input && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const [anio, mes, dia] = input.split('-');
    return `${dia}/${mes}/${anio}`;
  }
  const ahora = new Date();
  const dia = String(ahora.getDate()).padStart(2, '0');
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const anio = ahora.getFullYear();
  return `${dia}/${mes}/${anio}`;
}

function horaActual(): string {
  const ahora = new Date();
  const hh = String(ahora.getHours()).padStart(2, '0');
  const mm = String(ahora.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

async function iniciarServidor(): Promise<void> {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';

  app.use(express.json());

  app.get('/api/pedidos', async (req: Request, res: Response): Promise<void> => {
    try {
      const pedidos = await leerPedidos();
      const codigoQuery = typeof req.query.codigo === 'string' ? req.query.codigo.trim().toLowerCase() : '';
      if (codigoQuery) {
        const filtrados = pedidos.filter((p) => p.codigo.toLowerCase() === codigoQuery);
        res.json(filtrados);
        return;
      }
      res.json(pedidos);
    } catch {
      res.status(500).json({ error: 'No se pudieron leer los pedidos locales.' });
    }
  });

  app.patch('/api/pedidos/:codigo', async (req: Request, res: Response): Promise<void> => {
    const rawCodigo = req.params.codigo;
    const codigo = (Array.isArray(rawCodigo) ? rawCodigo[0] : rawCodigo ?? '').trim().toUpperCase();
    const { estado, fechaEstado } = req.body as { estado?: unknown; fechaEstado?: unknown };

    if (!codigo) {
      res.status(400).json({ error: 'El código de pedido es obligatorio.' });
      return;
    }

    if (typeof estado !== 'string' || !ESTADOS_VALIDOS.includes(estado as EstadoPedido)) {
      res.status(400).json({ error: 'Estado no válido. Use: En almacén, En ruta o Entregado.' });
      return;
    }

    if (fechaEstado !== undefined && typeof fechaEstado !== 'string') {
      res.status(400).json({ error: 'Formato de fecha no válido.' });
      return;
    }

    try {
      const pedidos = await leerPedidos();
      const index = pedidos.findIndex((p) => p.codigo.toUpperCase() === codigo);
      if (index === -1) {
        res.status(404).json({ error: `No se encontró el pedido ${codigo}.` });
        return;
      }

      const nuevaFecha = formatearFecha(typeof fechaEstado === 'string' && fechaEstado ? fechaEstado : undefined);
      pedidos[index] = {
        ...pedidos[index],
        estado: estado as EstadoPedido,
        fechaEstado: nuevaFecha,
        actualizado: `${nuevaFecha} - ${horaActual()}`,
      };

      await guardarPedidos(pedidos);
      res.json(pedidos[index]);
    } catch {
      res.status(500).json({ error: 'No se pudo actualizar el pedido.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Rayko Courier corriendo en http://${HOST}:${PORT}`);
  });
}

iniciarServidor();
