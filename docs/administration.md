# Guía de administración del catálogo

## 1. Iniciar el administrador local

En la carpeta del proyecto, ejecuta:

```bash
npm run admin
```

Esto inicia simultáneamente:

- Panel gráfico: `http://127.0.0.1:5174`
- API local: `http://127.0.0.1:3001`

Abre `http://127.0.0.1:5174` en tu navegador. Ambos procesos escuchan únicamente en tu equipo (`127.0.0.1`).

## 2. Crear un reloj

1. En el menú superior, haz clic en **Agregar reloj**.
2. Completa los campos obligatorios:
   - **Marca**
   - **Modelo**
   - **Precio COP** (número entero positivo, sin puntos ni comas; por ejemplo `450000`).
3. Opcionalmente agrega **Referencia**, **Descripción** y **Características opcionales** (solo se mostrarán en el sitio las características que completes).
4. Selecciona el estado en inventario:
   - **Disponible**: aparece primero en el catálogo con la etiqueta **Disponible**.
   - **Agotado**: permanece visible después de los disponibles con la etiqueta **Bajo encargo**.
5. En la sección de fotografías, selecciona una o más imágenes (JPG, PNG o WebP, máximo 15 MiB cada una). Se recomienda subir entre 4 y 6 fotografías.
6. Revisa las previsualizaciones, ajusta el orden y edita los textos alternativos (`alt`).
7. Haz clic en **Guardar reloj**. El servidor validará las imágenes con Sharp y generará automáticamente las versiones WebP optimizadas (`480`, `960` y `1440` px).

## 3. Editar un reloj y gestionar fotografías

1. Ve a **Relojes** y busca el modelo deseado.
2. Haz clic en **Editar**.
3. Modifica precio, disponibilidad, descripción, características o fotografías:
   - **Agregar más fotos:** usa **Seleccionar imágenes**; puedes mezclar fotos nuevas y existentes.
   - **Reordenar fotos:** usa las flechas izquierda/derecha en cada tarjeta. La primera imagen será siempre la foto principal del catálogo.
   - **Editar descripción (`alt`):** actualiza el campo de texto alternativo de cada fotografía.
   - **Eliminar fotos:** haz clic en **Quitar** (si eliminas fotografías existentes, el servidor creará automáticamente una copia de seguridad antes de guardar).
4. Haz clic en **Guardar reloj**.

## 4. Eliminar un reloj

1. Desde el listado **Relojes** o desde la pantalla de edición, haz clic en **Eliminar** / **Eliminar reloj**.
2. Confirma la acción en el diálogo emergente.
3. El sistema creará una copia de seguridad automática en `backups/`, actualizará `catalog.json` de forma atómica y eliminará la carpeta de imágenes del reloj.

## 5. Copias de seguridad y restauración

### Crear copia de seguridad

- **Desde el panel:** en la pestaña **Resumen**, haz clic en **Crear copia de seguridad**.
- **Desde terminal:**

```bash
npm run backup
```

Las copias se guardan en `backups/backup-<fecha>-<id>/` con `catalog.json`, `metadata.json` y las carpetas de imágenes correspondientes. La carpeta `backups/` está excluida de Git.

### Restaurar una copia de seguridad

1. Lista las copias disponibles:

```bash
npm run restore
```

2. Restaura una copia específica o la más reciente:

```bash
npm run restore -- --backup=NOMBRE_DE_LA_CARPETA
# o bien:
npm run restore -- --latest
```

El script valida la integridad del respaldo antes de aplicarlo y guarda automáticamente una copia preventiva (`pre-restore`) del estado anterior.

## 6. Revisar localmente antes de publicar

1. Detén el administrador si deseas comprobar que el catálogo es independiente, o abre una nueva terminal.
2. Valida datos e imágenes:
   ```bash
   npm run validate
   ```
3. Ejecuta las pruebas y la compilación:
   ```bash
   npm test
   npm run build
   ```
4. Previsualiza el catálogo compilado con `npm run preview` y verifica en `http://127.0.0.1:4173` que los precios, fotos, filtros y enlaces de detalle funcionen correctamente.
