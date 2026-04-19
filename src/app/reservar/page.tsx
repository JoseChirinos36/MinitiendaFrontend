'use client';

import { useEffect, useState } from 'react';
import { createReservation } from '../../services/reservationService';
import { getProducts } from '../../services/productService';
import Link from 'next/link';

export default function ReservarPage() {
  const [formData, setFormData] = useState({
    productId: '',
    clientName: '',
    quantity: 0
  });
  const [serverError, setServerError] = useState<any>(null);
  const [productosDisponibles, setProductosDisponibles] = useState<any[]>([]);

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        // Pedimos 100 productos de golpe para que el Select esté lleno
        // (En sistemas gigantes se usa un buscador autocompletable, pero un select es ideal ahora)
        const data = await getProducts(0, 100);
        setProductosDisponibles(data.content || []);
      } catch (error) {
        console.error("Error al cargar productos para el select", error);
      }
    };
    cargarProductos();
  }, []);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    try {
      const response = await createReservation(formData);

      console.log("Datos recibidos del servidor:", response);
      alert('✅ Reserva creada con éxito');

      // 3. Opcional: Limpiar el formulario
      setFormData({ productId: '', clientName: '', quantity: 0 });
    } catch (err: any) {
      console.error("Error al crear reserva:", err);
      setServerError({
        status: err.status,
        message: err.message
      });
      // ALERTA DE SEGURIDAD: Si falla, que siempre avise
      //alert(`❌ Error: El campo '${err.attributeName || err.message}' tiene un problema.`);
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Nueva Reserva</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="w-full">
            <label className="text-xs font-bold text-gray-500 uppercase">Producto a Reservar</label>
            <select
              className="border border-gray-300 p-2 rounded w-full mt-1 bg-white text-gray-700"
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              required
            >
              <option value="" disabled>-- Seleccione un producto --</option>

              {/* Recorremos los productos y pintamos las opciones */}
              {productosDisponibles.map((p) => (
                <option
                  key={p.id}
                  value={p.id}
                  disabled={p.stockAviable <= 0} // Extra de UX: deshabilitar si no hay stock
                >
                  {p.codeProduct} - {p.nameProduct} (Disp: {p.stockAviable})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre del Cliente</label>
            <input
              type="text"
              className="mt-1 block w-full border border-gray-300 rounded-md p-2 text-black"
              onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
              required
            />

            {/* VALIDACIÓN VISUAL */}
            {serverError?.attributeName === 'clientName' && (
              <p className="text-red-500 text-sm">Nombre del cliente no es valido</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Cantidad</label>
            <input
              type="number"
              className="mt-1 block w-full border border-gray-300 rounded-md p-2 text-black"
              onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
              required
            />
          </div>
          {/* ERROR DEL CANAL (El que te da problemas) */}
          {serverError?.attributeName === 'canal' && (
            <div className="bg-red-50 border-l-4 border-red-500 p-2">
              <p className="text-red-700 text-xs font-bold">Error de Validación:</p>
              <p className="text-red-600 text-xs">El valor '{serverError.value}' no es aceptado por el servidor.</p>
            </div>
          )}

          {serverError && (
          <div className="w-full mb-4 p-4 bg-red-50 border border-red-300 rounded-lg flex items-start gap-3">
            <span className="text-red-500 mt-0.5 text-lg">⚠️</span>
            <div>
              {serverError.status && (
                <span className="inline-block px-2 py-0.5 bg-red-200 text-red-800 text-xs font-bold rounded mb-1">
                  Error {serverError.status}
                </span>
              )}
              <p className="text-sm text-red-700 font-medium">
                {serverError.message}
              </p>
            </div>
          </div>
        )}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700 transition"
          >
            Confirmar Reserva
          </button>

        </form>
        <Link href="/reservar/historial" className="mt-4 block text-center text-blue-600 underline">
          Ver Historial de Reservas
        </Link>
      </div>
    </div>

  );
}