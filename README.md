Módulo Frontend - Panel de Gestión de Reservas

## Getting Started
Este proyecto contiene la interfaz de usuario para el sistema de reservas de inventario. Está diseñada para ofrecer una experiencia fluida (Single Page Application), tolerante a fallos y con retroalimentación clara para el usuario.

## Stack Tecnologico
* **Framework**: Next.js (React).
* **Estilos**: Tailwind CSS.
* **Integración API**: Cliente HTTP nativo (fetch) con manejo avanzado de promesas y estados HTTP.

## Instrucciones de Ejecución

Para levantar el proyecto:

```bash
cd frontend-folder
npm install
npm run dev
```

* Abrira en (http://localhost:3000) en el navegador.

* Para el formulario: http://localhost:3000/reservar


## Decisiones de UX y Diseño
 * **Comunicación Resiliente:** 
	Se implementó una capa de servicio que procesa las respuestas del backend. El sistema detecta específicamente los errores de validación de Quarkus (formato violations) y los traduce en alertas legibles para el usuario.

* **Gestión de Estados:** 
	Uso de Next.js para navegación sin recarga de página (SPA).

* **UX Preventivo:**
	El selector de productos en la creación de reservas muestra el stock disponible en tiempo real y deshabilita opciones sin inventario, reduciendo errores antes de que lleguen al servidor.

* **Privacidad (Masking):** 
	Implementación de enmascaramiento de datos sensibles en el historial. El frontend solo recibe y muestra el nombre del cliente procesado (J***n), cumpliendo con estándares de seguridad visual.

* **Filtros Dinámicos:** 
	Implementación de búsqueda avanzada combinable (Nombre, Fecha, Estado) mediante URLSearchParams, permitiendo compartir o guardar búsquedas específicas mediante la URL.

## Componentes Principales
	* Listado de Productos: Tabla con paginación dinámica controlada desde el servidor.

	* Historial con Filtros: Panel de búsqueda optimizado para grandes volúmenes de datos.

	* Formulario de Reserva: Validación inmediata de campos obligatorios y cantidades.

## Supuestos y Casos Borde Contemplados

 Para asegurar la funcionalidad del sistema se manejaron los siguientes casos en las interfaces: 

* **Validaciones Preventivas (Cantidades Inválidas):** Para evitar peticiones innecesarias al servidor, el formulario de creación bloquea desde el origen el envío de cantidades en 0, números negativos o valores decimales.
* **Filtros que no rompen la paginación:** El historial de reservas cuenta con un buscador combinado (texto libre, fechas y estado). Para evitar que las búsquedas rompan la paginación, el frontend utiliza URLSearchParams para enviar dinámicamente solo los filtros activos en la URL, garantizando un listado estable.

* **Prevención de Errores de Stock:** El selector de productos en el formulario de creación interactúa con el inventario actualizado, mostrando visualmente el stock disponible y restringiendo operaciones sobre productos agotados.