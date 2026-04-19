// src/services/productService.ts

const API_URL = 'http://localhost:8080/api/product';// Ajusta si tu endpoint es distinto

export const getProducts = async (page: number = 0, size: number = 10) => {
  const queryUrl = `${API_URL}?page=${page}&size=${size}`;
  const response = await fetch(queryUrl, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Error al obtener los productos');
  }

  const data = await response.json();
  
  return data; 
};

export const createProduct = async (productData: any) => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(productData),
  });

  // Leemos la respuesta una sola vez
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    // Lanzamos el objeto de error de validación de Quarkus
    throw result || { message: "Error desconocido en el servidor" };
  }

  return result;
};