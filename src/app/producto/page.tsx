// src/app/productos/page.tsx
'use client';
import { useEffect, useState } from 'react';
import { getProducts, createProduct } from '../../services/productService';
import Link from 'next/link';

export default function ProductosPage() {
  const [productos, setProductos] = useState<any[]>([]);
  // Ajusta estos campos según lo que espere tu DTO en Java
  const [formData, setFormData] = useState({ nameProduct: '', stockTotal: 0, codeProduct: '' });
  const [serverError, setServerError] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);


  useEffect(() => {
    cargarDatos();
  }, [page,size]);

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const data = await getProducts(page, size);
      setProductos(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    try {
      await createProduct(formData);
      alert("✅ Producto creado con éxito");

      // Limpiamos el formulario
      setFormData({ nameProduct: '', stockTotal: 0, codeProduct: '' });

      setPage(0);
      cargarDatos();
    } catch (err: any) {
      console.error("Error capturado:", err);
      setServerError(err);
      alert(`❌ Error: Revisa el campo ${err.attributeName || 'los datos enviados'}`);
    }
  };

  return (
    <div className="p-8 text-black bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-6 max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-800">📦 Gestión de Productos</h1>
        
        <Link 
          href="/reservar/historial"
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors font-medium flex items-center gap-2"
        >
          📋 Ver Reservas
        </Link>
      </div>

      {/* SECCIÓN 1: FORMULARIO DE CREACIÓN */}
      <div className="bg-white p-6 rounded-lg shadow-sm border mb-8 max-w-4xl">
        <h2 className="text-xl font-semibold mb-4 border-b pb-2">Nuevo Producto</h2>

        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-start">
          <div className="flex-1 w-full">
            <input
              placeholder="Nombre del Producto"
              className={`border p-2 rounded w-full ${serverError?.attributeName === 'nameProduct' ? 'border-red-500' : ''}`}
              value={formData.nameProduct}
              onChange={(e) => setFormData({ ...formData, nameProduct: e.target.value })}
              required
            />
            {serverError?.attributeName === 'name' && (
              <p className="text-red-500 text-xs mt-1">Valor inválido: {serverError.message || serverError.value}</p>
            )}
          </div>
          <div className="flex-1 w-full">
            <input
              placeholder="Código del Producto (Ej: PROD-001)"
              className={`border p-2 rounded w-full ${serverError?.attributeName === 'codeProduct' ? 'border-red-500' : ''}`}
              value={formData.codeProduct}
              onChange={(e) => setFormData({ ...formData, codeProduct: e.target.value })}
              required
            />
            {/* Mostrar el mensaje de error si falla el código */}
            {serverError?.attributeName === 'codeProduct' && (
              <p className="text-red-500 text-xs mt-1">Valor inválido: {serverError.message || serverError.value}</p>
            )}
          </div>
          <div className="w-full md:w-32">
            <input
              type="number"
              placeholder="Stock"
              className="border p-2 rounded w-full"
              value={formData.stockTotal || ''}
              onChange={(e) => setFormData({ ...formData, stockTotal: parseInt(e.target.value) })}
            />
          </div>

          <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors w-full md:w-auto font-medium">
            Guardar
          </button>
          {serverError && !serverError.attributeName && (
          <div className="w-full mt-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded text-sm">
            ❌ {serverError.message || "Error desconocido al intentar guardar."}
          </div>
        )}
        </form>
      </div>

      {/* SECCIÓN 2: TABLA DE CONSULTA */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden max-w-4xl">
        <h2 className="text-xl font-semibold p-6 border-b bg-gray-50">Catálogo de Productos</h2>

        {loading ? (
          <p className="p-6 text-center text-gray-500">Cargando productos...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b">
                  {/* Columna de ID eliminada */}
                  <th className="p-3 text-sm font-semibold text-gray-700">Codigo</th>
                  <th className="p-3 text-sm font-semibold text-gray-700">Nombre</th>
                  <th className="p-3 text-sm font-semibold text-gray-700">Stock</th>
                  <th className="p-3 text-sm font-semibold text-gray-700">Stock reservado</th>
                  <th className="p-3 text-sm font-semibold text-gray-700">Estado</th>
                </tr>
              </thead>
              <tbody>
                {productos.length > 0 ? (
                  productos.map((p: any) => (
                    <tr key={p.id} className="border-b hover:bg-gray-50 transition-colors text-black">
                      <td className="p-3 font-medium">{p.codeProduct}</td>
                      <td className="p-3 text-green-700 font-semibold">{p.nameProduct}</td>
                      <td className="p-3">{p.stockAviable}</td>
                      <td className="p-3">{p.stockReserve}</td>
                      <td className="p-3">
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          Activo
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    {/* Ajustamos el colSpan a 4 porque quitamos una columna */}
                    <td colSpan={4} className="p-6 text-center text-gray-500">
                      No hay productos registrados en la base de datos.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            {/* NUEVO: Controles de Paginación */}
            {totalPages > 0 && (
              <div className="flex items-center justify-between p-4 border-t bg-gray-50">
                           <div className="flex items-center gap-2">
              <label htmlFor="pageSize" className="text-sm font-medium text-gray-600">
                Mostrar:
              </label>
              <select
                id="pageSize"
                value={size}
                onChange={(e) => {
                  setSize(Number(e.target.value));
                  setPage(0); // IMPORTANTE: Al cambiar el tamaño, lo devolvemos a la página 0 para evitar errores
                }}
                className="border border-gray-300 bg-white text-gray-700 text-sm rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value={5}>5 registros</option>
                <option value={10}>10 registros</option>
                <option value={20}>20 registros</option>
                <option value={50}>50 registros</option>
              </select>
            </div> 
                <span className="text-sm text-gray-600 font-medium">
                  Página {page + 1} de {totalPages === 0 ? 1 : totalPages}
                </span>

                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 0}
                    className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page >= totalPages - 1}
                    className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}