# TogetherPrice

Tienda web independiente con diseño oscuro, catálogo digital y conexión opcional a Shopify Storefront API.

## Estado actual

La rama `feature/storefront` contiene la primera interfaz responsive de TogetherPrice:
- Portada y navegación.
- Catálogo inicial de demostración (Netflix, Disney+, Prime Video, HBO Max y Crunchyroll).
- Búsqueda y filtros.
- Carrito lateral y cálculo del subtotal.
- Capa de integración para consultar productos de Shopify y crear el carrito de checkout.

La vista de demostración no procesa pagos. Para habilitar productos reales y checkout, se debe configurar Shopify.

## Ejecutar localmente

Como es una web estática, puedes abrir `index.html` en el navegador o servir la carpeta con cualquier servidor estático local.

## Conectar Shopify

1. En Shopify, configura el canal/app que habilite Storefront API y crea un token de acceso público Storefront.
2. Copia `shopify-config.example.js` como `shopify-config.js`.
3. En `shopify-config.js`, configura el dominio `*.myshopify.com`, el token público y la versión de API.
4. Publica en un hosting HTTPS y verifica que los productos tengan variantes disponibles para la venta.

La tienda consulta productos mediante Storefront API y crea un carrito que redirige al checkout alojado por Shopify. No se usa Admin API desde el navegador.

**Seguridad:** nunca incluyas contraseñas, claves privadas ni tokens de Admin API en archivos del frontend. El token Storefront público está diseñado para uso en el cliente, pero debe limitarse a los permisos necesarios.

## Archivos principales

- `index.html`: estructura de la tienda.
- `styles.css`: diseño responsive oscuro.
- `app.js`: catálogo, carrito y comunicación Storefront API.
- `shopify-config.example.js`: plantilla de configuración.

## Pendiente antes de producción

- Configurar el dominio real de Shopify y el token Storefront público.
- Sustituir precios y textos de demostración por los productos y condiciones reales de venta.
- Validar permisos, disponibilidad, impuestos, moneda, envíos y políticas aplicables.
- Probar el checkout en el entorno de Shopify.
- Configurar hosting y dominio HTTPS.
