# SoundAtlas

[Probar la aplicación](https://djimenezcr07.github.io/soundatlas/) · [English](README.md) · [Danny Jiménez Palma](https://github.com/djimenezcr07)

Explorador musical bilingüe construido con **React, TypeScript y Vite**. Permite descubrir discografías, comparar lanzamientos y guardar una colección personal sin crear una cuenta.

[![SoundAtlas con el disco Currents y una selección de artistas y álbumes](docs/discover.webp)](https://djimenezcr07.github.io/soundatlas/)

## Prueba el recorrido

1. Pulsa **ES**, busca **Coldplay** y selecciona **Álbumes**. Abre **Cronología de lanzamientos** y elige un año. Pulsa la misma barra para quitar el filtro.
2. Abre una portada para revisar la fecha, la duración de las pistas, los créditos disponibles y los enlaces a Deezer y a la búsqueda de Spotify.
3. Pulsa **Comparar** y elige **The Weeknd**. Las barras de ambos artistas usan la misma escala. Una barra más larga indica más lanzamientos en ese año.
4. Guarda un álbum o artista con el corazón y entra en **Biblioteca**. Los favoritos, el idioma, la comparación y las visitas recientes quedan en este navegador. Puedes borrar el historial por separado.

## Diseño y datos

El disco destacado cambia de portada, paleta y metadatos al avanzar por el carrusel. En móvil aparece sobre el título. La interfaz respeta la preferencia de movimiento reducido y admite navegación por teclado.

[Acceso al catálogo](src/api.ts) · [Filtros y estadísticas](src/model.ts) · [Pruebas](tests/model.test.mjs)

La aplicación envía las consultas al catálogo público de Deezer mediante JSONP desde un origen fijo. Agrupa las pulsaciones, ignora respuestas anteriores y conserva consultas exitosas en memoria. Si falla la API, la [selección editorial](src/catalog.json) permite consultar artistas y discos destacados. Las imágenes se cargan desde el proveedor.

La comparación cuenta cada edición con identificador propio y consulta hasta 2.000 lanzamientos por artista. Las fechas y los créditos pueden variar por mercado. Spotify abre una búsqueda por artista o álbum. La reproducción se realiza en la plataforma externa.

## Desarrollo local

Usa Node.js 24 y npm. El proyecto funciona sin claves de API.

```sh
npm ci
npm run dev
npm test
npm run build
npx vite preview
```

[GitHub Actions](.github/workflows/pages.yml) ejecuta las pruebas y compila TypeScript antes de publicar `dist/` en GitHub Pages con cada cambio en `main`.

Las portadas y fotografías proceden de [Deezer](https://www.deezer.com/) y pertenecen a sus respectivos titulares. Tipografías Manrope y Space Grotesk. Iconos de Lucide.
