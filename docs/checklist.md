# Checklist definitivo de aceptación

Marca cada punto manualmente durante la revisión final antes y después del primer despliegue público.

## 1. Configuración

- [ ] Repositorio configurado.
- [ ] React y Vite funcionando.
- [ ] Dependencias instaladas y bloqueadas en `package-lock.json`.
- [ ] Aplicación pública y administrador separados.
- [ ] Scripts de desarrollo, test, validación y build funcionando.
- [ ] Estructura de carpetas creada.

## 2. Datos

- [ ] Modelo JSON implementado.
- [ ] UUID único por producto.
- [ ] Slugs únicos.
- [ ] Marca y modelo obligatorios.
- [ ] Precio COP entero y positivo.
- [ ] Características opcionales.
- [ ] Dos estados internos válidos.
- [ ] Al menos una imagen por producto publicado.
- [ ] Fechas ISO de creación y modificación.
- [ ] Validador de catálogo funcional.

## 3. Catálogo

- [ ] Listado general funcional.
- [ ] Tarjetas con fotografía, marca, modelo, precio y disponibilidad.
- [ ] Disponibles ordenados antes que Bajo encargo.
- [ ] Más recientes primero dentro de cada estado.
- [ ] Buscador por marca y modelo.
- [ ] Filtro por marca.
- [ ] Filtro por precio.
- [ ] Filtro por disponibilidad.
- [ ] Filtros combinables.
- [ ] Limpiar filtros.
- [ ] Estado sin resultados.
- [ ] Detalle individual.
- [ ] Galería de imágenes.
- [ ] Características opcionales visibles correctamente.
- [ ] Regreso al catálogo.
- [ ] Estado de filtros conservado al volver.
- [ ] Rutas directas y recargas funcionales.
- [ ] Página no encontrada.

## 4. WhatsApp

- [ ] Número configurable en un solo archivo (`src/config/site.js`).
- [ ] Mensaje correcto para Disponible.
- [ ] Mensaje correcto para Bajo encargo.
- [ ] URL codificada correctamente.
- [ ] Botón deshabilitado o aviso claro cuando falte configurar el número.

## 5. Administración

- [ ] Dashboard con resumen.
- [ ] Listado administrativo.
- [ ] Crear reloj.
- [ ] Editar reloj.
- [ ] Eliminar reloj con confirmación.
- [ ] Cambiar precio.
- [ ] Cambiar disponibilidad.
- [ ] Cargar varias imágenes.
- [ ] Reordenar imágenes.
- [ ] Eliminar imágenes.
- [ ] Editar textos alternativos.
- [ ] Validar y optimizar fotografías.
- [ ] Errores comprensibles.
- [ ] Persistencia comprobada al cerrar y volver a abrir.
- [ ] Panel accesible solo localmente.
- [ ] Catálogo funcional con administrador apagado.

## 6. Integridad y backups

- [ ] Escritura atómica del JSON.
- [ ] Backup manual.
- [ ] Backup antes de operaciones destructivas.
- [ ] Restauración documentada y validada.
- [ ] No se borran imágenes antes de confirmar el nuevo JSON.
- [ ] Backups excluidos de Git y de la compilación pública.

## 7. Diseño y accesibilidad

- [ ] Identidad blanco minimalista aplicada.
- [ ] Diseño mobile first.
- [ ] Adaptación a tablet y escritorio.
- [ ] Contraste adecuado.
- [ ] Textos legibles.
- [ ] Foco visible.
- [ ] Navegación por teclado.
- [ ] Labels y nombres accesibles.
- [ ] Alt en imágenes.
- [ ] Estados no comunicados únicamente por color.
- [ ] Panel de filtros accesible.
- [ ] Galería operable.
- [ ] Áreas táctiles adecuadas.

## 8. Rendimiento

- [ ] Imágenes WebP.
- [ ] Variantes 480, 960 y 1440 cuando corresponda.
- [ ] Lazy loading en imágenes secundarias.
- [ ] Dimensiones o proporciones para prevenir saltos.
- [ ] Sin dependencias visuales innecesarias.
- [ ] Sin solicitudes duplicadas al catálogo.
- [ ] Caché configurada.
- [ ] Build optimizado.

## 9. Pruebas

- [ ] Pruebas unitarias ejecutadas.
- [ ] Pruebas de API ejecutadas.
- [ ] Pruebas de filtros ejecutadas.
- [ ] Pruebas de disponibilidad y ordenamiento ejecutadas.
- [ ] Pruebas de WhatsApp ejecutadas.
- [ ] Pruebas de persistencia ejecutadas.
- [ ] Pruebas de imágenes ejecutadas.
- [ ] Pruebas responsive ejecutadas.
- [ ] Consola sin errores relevantes.
- [ ] Build de producción exitoso.

## 10. Publicación y entrega

- [ ] Cloudflare Pages configurado.
- [ ] GitHub vinculado.
- [ ] Despliegue inicial verificado.
- [ ] HTTPS funcional.
- [ ] Subdominio `pages.dev` funcional.
- [ ] Rutas de detalle funcionales en producción.
- [ ] Administrador excluido de `dist/`.
- [ ] Actualización posterior mediante Git verificada.
- [ ] README completo.
- [ ] Guía de administración completa.
- [ ] Guía de despliegue completa.
- [ ] Guía de backup y restauración completa.
- [ ] Número de WhatsApp pendiente de configuración claramente documentado.
