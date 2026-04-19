const API_URL = 'http://localhost:8080/api/Reservation';

export const createReservation = async (data: any) => {
  const payload = { ...data, canal: "WEB" };

const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  // 👇 Fíjate que saltamos directo al IF, sin hacer ningún response.json() antes.

  if (!response.ok) {
const errorText = await response.text();
    let errorData;

    try {
      errorData = errorText ? JSON.parse(errorText) : {};
    } catch (e) {
      throw { 
        status: response.status, 
        message: errorText || "Error en el servidor (Sin mensaje detallado)" 
      };
    }

    // Por defecto, intentamos tomar el 'message' normal (para 409, 500, etc.)
    let errorMessage = errorData.message;

    // LÓGICA EXCLUSIVA PARA EL 400 (Errores de validación de Quarkus)
    if (response.status === 400 && errorData.violations && errorData.violations.length > 0) {
      // Extraemos el nombre del campo y su mensaje
        const mensajeValidacion = errorData.violations[0].message;
      
      // Armamos un mensaje más descriptivo para el usuario
      errorMessage = `Validación fallida: ${mensajeValidacion}`;
    }

    throw {
      status: errorData.status || response.status,
      message: errorMessage || "No se pudo procesar la operación"
    };
  }

  // 5. Si la respuesta FUE OK (200 o 201), recién aquí leemos el JSON del éxito.
  return await response.json();
};


export const getReservations = async (filters: {
  startDate?: string;
  endDate?: string;
  status?: string;
  query?: string;
  page: number;
  size: number;
}) => {
  // Construimos los parámetros dinámicamente
  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.status) params.append('status', filters.status);
  if (filters.query) params.append('query', filters.query);
  params.append('page', filters.page.toString());
  params.append('size', filters.size.toString());

  const response = await fetch(`${API_URL}?${params.toString()}`);
  if (!response.ok) throw new Error('Error al obtener el historial');
  return await response.json();
};

export const cancelReservation = async (id: string) => {
  const response = await fetch(`http://localhost:8080/api/Reservation/${id}/cancelar`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    }
    // Si tu backend requiere un body aunque sea vacío, descomenta la siguiente línea:
    // body: JSON.stringify({}) 
  });

  if (!response.ok) {
    throw new Error('No se pudo cancelar la reserva');
  }

  return await response.json();
};