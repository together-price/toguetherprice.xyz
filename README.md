# TogetherPrice

Base inicial de desarrollo para la plataforma web TogetherPrice.

## Estado

Este repositorio contiene un esqueleto mínimo de Node.js para comenzar el desarrollo. Todavía no incluye una tienda Shopify, credenciales, pagos ni despliegue a producción.

## Requisitos

- Node.js 20 o superior
- npm

## Desarrollo local

```bash
npm test
npm run check
```

## Automatización

GitHub Actions ejecuta comprobaciones de sintaxis y pruebas al hacer push a `main`, al abrir o actualizar pull requests hacia `main`, y manualmente desde la pestaña Actions.

## Estructura

- `src/components/`: componentes reutilizables.
- `src/pages/`: páginas y vistas.
- `src/styles/`: estilos.
- `src/services/`: servicios e integraciones.
- `public/`: recursos estáticos.
- `tests/`: pruebas automatizadas.

## Próximos pasos

1. Definir si el frontend será una aplicación independiente o un tema/extensión de Shopify.
2. Elegir la arquitectura y las tecnologías.
3. Implementar diseño, catálogo y flujo de compra conforme a las capacidades y condiciones de las plataformas autorizadas.
4. Configurar secretos de forma segura cuando existan integraciones.
5. Añadir despliegue solo después de validar el entorno de destino.

## Seguridad

No subas claves API, contraseñas, tokens ni archivos `.env` al repositorio.
