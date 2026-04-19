'use client';
import { useEffect, useState } from 'react';
import { cancelReservation, getReservations } from '../../../services/reservationService';
import Link from 'next/link';

export default function HistorialPage() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filterText, setFilterText] = useState('');
const [filterStatus, setFilterStatus] = useState('');
const [startDate, setStartDate] = useState('');
const [endDate, setEndDate] = useState('');

const [page, setPage] = useState(0);
const [size, setSize] = useState(10);
const [totalPages, setTotalPages] = useState(0);

useEffect(() => {
  cargarHistorial();
}, [page, size]);

const cargarHistorial = async () => {
  setLoading(true);
  try {
    const data = await getReservations({
      query: filterText,
      status: filterStatus,
      startDate,
      endDate,
      page,
      size
    });
    setReservas(data.content || []);
    setTotalPages(data.totalPages || 0);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};


const handleCancelar = async (id: string) => {
  if (!confirm("¿Estás seguro de que deseas cancelar esta reserva?")) return;

  try {
    await cancelReservation(id);
    alert("✅ Reserva cancelada correctamente");
    cargarHistorial(); // Refrescamos la tabla para ver el cambio de estado a "Canceled"
  } catch (error) {
    alert("❌ Error al cancelar la reserva");
  }
};

  if (loading) return <p className="p-10">Cargando historial...</p>;

  return (
    
    <div className="p-10 bg-white min-h-screen text-black">
      <h1 className="text-2xl font-bold mb-6">Historial de Reservas</h1>
      {/* BARRA DE FILTROS */}
      <div className="bg-white p-4 rounded-lg shadow-sm border mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          
          {/* Texto Libre */}
          <div className="md:col-span-2">
            <label className="text-xs font-bold text-gray-500 uppercase">Buscar</label>
            <input 
              type="text"
              placeholder="Nombre cliente, código producto..."
              className="border p-2 rounded w-full mt-1 text-black"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>

          {/* Estado */}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Estado</label>
            <select 
              className="border p-2 rounded w-full mt-1 text-black bg-white"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="Activate">Activo</option>
              <option value="Canceled">Cancelado</option>
              <option value="Expired">Expirado</option>
            </select>
          </div>

          {/* Fecha Inicio */}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Desde</label>
            <input 
              type="date"
              className="border p-2 rounded w-full mt-1 text-black"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          {/* Fecha Fin */}
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase">Hasta</label>
            <input 
              type="date"
              className="border p-2 rounded w-full mt-1 text-black"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end mt-4 gap-2">
          <button 
            onClick={() => {
              // Limpiar filtros
              setFilterText('');
              setFilterStatus('');
              setStartDate('');
              setEndDate('');
              setPage(0);
              // Forzamos la carga con filtros limpios
              setTimeout(cargarHistorial, 100);
            }}
            className="text-gray-500 text-sm font-medium hover:underline"
          >
            Limpiar filtros
          </button>
          <button 
            onClick={() => { setPage(0); cargarHistorial(); }}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-all"
          >
            Filtrar Resultados
          </button>
        </div>
      </div>
      <table className="min-w-full border">
        <thead>
          <tr className="bg-gray-100">          
            <th className="border p-2">Cliente</th>
            <th className="border p-2">Estatus</th>
            <th className="border p-2">Cantidad</th>
            <th className="border p-2">Producto</th>
            <th className="border p-2">Canal</th>
            <th className="border p-2">Fecha de creación</th>
            <th className="border p-2">Fecha de expiración</th>
            <th className="border p-2">Acciones</th>            
          </tr>
        </thead>
        <tbody>
          {reservas.length > 0 ? (
            reservas.map((r: any) => (
  <tr key={r.id} className="hover:bg-gray-50">
    <td className="border p-2">{r.clientName}</td>
    <td className="border p-2">
{(() => {
    // Definimos los estilos por estatus
    const statusStyles: { [key: string]: string } = {
      'Activate': 'bg-green-100 text-green-700 border-green-200',
      'Canceled': 'bg-red-100 text-red-700 border-red-200',
      'Expired':  'bg-amber-100 text-amber-700 border-amber-200', // Color ámbar/naranja
    };

    // Obtenemos el estilo o usamos uno gris por defecto
    const currentStyle = statusStyles[r.status] || 'bg-gray-100 text-gray-700';

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${currentStyle}`}>
        {r.status === 'Activate' ? 'Activa' : 
         r.status === 'Canceled' ? 'Cancelada' : 'Expirada'}
      </span>
    );
  })()}
    </td>
    <td className="border p-2">{r.quantity}</td>
    <td className="border p-2 font-mono text-xs">{r.codeProduct}</td>
    <td className="border p-2">{r.channel}</td>
    <td className="border p-2 text-xs">
      {new Date(r.createdAt).toLocaleString()}
    </td>
    <td className="border p-2 text-xs">
      {new Date(r.expiredAt).toLocaleString()}
    </td>    
    <td className="p-3 text-center">
              {/* Solo mostramos el botón si la reserva no está cancelada ya */}
              {r.status !== 'Canceled' && (
                <button 
                  onClick={() => handleCancelar(r.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded text-sm transition-colors"
                >
                  Cancelar
                </button>
              )}
            </td>
  </tr>
))
          ) : (
            <tr>
              <td colSpan={5} className="text-center p-4">No hay reservas registradas</td>
            </tr>
          )}
        </tbody>
      </table>
      <div>
        <Link href="/reservar" className="mt-4 block text-center text-blue-600 underline">
          Regresar
        </Link>
        <Link href="/producto" className="mt-4 block text-center text-blue-600 underline">
          productos
        </Link>        
      </div>
    </div>
  );
}