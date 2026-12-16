const config = window.SHOPIFY_CONFIG || {};
const money = (value) => new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(Number(value || 0));
const demoProducts = [
  { id:"demo-netflix", title:"Netflix", category:"Series y películas", description:"Opciones de entretenimiento para tus noches de series.", price:19.90, badge:"Popular", handle:"netflix", visual:"netflix" },
  { id:"demo-disney", title:"Disney+", category:"Series y películas", description:"Historias, películas y contenido para compartir.", price:17.90, badge:"Favorito", handle:"disney-plus", visual:"disney" },
  { id:"demo-prime", title:"Prime Video", category:"Series y películas", description:"Películas y series para descubrir nuevos mundos.", price:14.90, badge:"", handle:"prime-video", visual:"prime" },
  { id:"demo-max", title:"HBO Max", category:"Series y películas", description:"Grandes historias, series y películas.", price:16.90, badge:"", handle:"hbo-max", visual:"max" },
  { id:"demo-crunchyroll", title:"Crunchyroll", category:"Anime", description:"Anime y estrenos para fans de todo tipo.", price:12.90, badge:"Anime", handle:"crunchyroll", visual:"crunchyroll" }
];
let products = demoProducts;
let cart = [];
let activeFilter = "Todos";
let shopifyReady = Boolean(config.domain && config.publicToken);

const grid = document.querySelector("#product-grid");
const status = document.querySelector("#catalog-status");
const toast = document.querySelector("#toast");

function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function productMarkup(product) {
  const visual = product.visual || "default";
  const price = product.price ?? product.priceRange?.minVariantPrice?.amount ?? 0;
  const disabled = product.availableForSale === false;
  return `<article class="product-card">
    <div class="product-visual visual-${visual}">
      ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
      <span class="visual-wordmark">${product.title}</span>
    </div>
    <div class="product-content">
      <span class="product-category">${product.category || "Entretenimiento"}</span>
      <h3>${product.title}</h3>
      <p class="product-description">${product.description || "Descubre este producto digital."}</p>
      <div class="product-bottom"><span class="product-price">${money(price)} <small>/ plan</small></span>
      <button class="add-button" data-add="${product.id}" aria-label="Agregar ${product.title}" ${disabled ? "disabled" : ""}>＋</button></div>
    </div>
  </article>`;
}
function renderProducts() {
  const query = document.querySelector("#product-search").value.trim().toLowerCase();
  const filtered = products.filter(p => (activeFilter === "Todos" || p.category === activeFilter) && p.title.toLowerCase().includes(query));
  grid.innerHTML = filtered.length ? filtered.map(productMarkup).join("") : '<p class="catalog-footnote">No encontramos productos con esa búsqueda.</p>';
}
function renderCart() {
  document.querySelector("#cart-count").textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#cart-items").innerHTML = cart.length ? cart.map(item => `
    <div class="cart-line"><div><strong>${item.title}</strong><small>${item.quantity} × ${money(item.price)}</small></div><div><strong>${money(item.price * item.quantity)}</strong><button class="remove-line" data-remove="${item.id}">Quitar</button></div></div>`).join("") : '<div class="empty-cart">Tu carrito está esperando<br>por algo increíble. <span>✦</span></div>';
  document.querySelector("#cart-subtotal").textContent = money(cart.reduce((sum,item) => sum + item.price * item.quantity, 0));
  document.querySelector("#checkout-button").disabled = !cart.length || !shopifyReady;
}
function openCart() { document.body.classList.add("cart-open"); document.querySelector("#cart-drawer").setAttribute("aria-hidden","false"); }
function closeCart() { document.body.classList.remove("cart-open"); document.querySelector("#cart-drawer").setAttribute("aria-hidden","true"); }

async function shopifyRequest(query, variables = {}) {
  const response = await fetch(`https://${config.domain}/api/${config.apiVersion || "2026-10"}/graphql.json`, {
    method:"POST",
    headers:{"Content-Type":"application/json","X-Shopify-Storefront-Access-Token":config.publicToken},
    body:JSON.stringify({query,variables})
  });
  if (!response.ok) throw new Error("No se pudo conectar con Shopify.");
  const payload = await response.json();
  if (payload.errors?.length) throw new Error(payload.errors[0].message);
  return payload.data;
}
async function loadShopifyProducts() {
  const query = `query StorefrontProducts { products(first: 30) { nodes { id title handle description priceRange { minVariantPrice { amount currencyCode } } featuredImage { url altText } variants(first: 1) { nodes { id availableForSale } } } } }`;
  const data = await shopifyRequest(query);
  products = data.products.nodes.map(p => ({
    ...p, price:Number(p.priceRange.minVariantPrice.amount), category:"Series y películas",
    description:p.description || "Producto digital disponible en nuestra tienda.",
    availableForSale:p.variants.nodes[0]?.availableForSale ?? true,
    variantId:p.variants.nodes[0]?.id, visual:({netflix:"netflix","disney-plus":"disney","prime-video":"prime","hbo-max":"max",crunchyroll:"crunchyroll"})[p.handle] || "default"
  }));
  status.textContent = "Catálogo conectado a Shopify.";
  renderProducts();
}
async function createCheckout() {
  const lines = cart.map(item => ({ merchandiseId:item.variantId, quantity:item.quantity }));
  if (lines.some(line => !line.merchandiseId)) return notify("Este producto de demostración aún no está conectado a Shopify.");
  const query = `mutation CreateCart($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) { cart { checkoutUrl } userErrors { message } } }`;
  try {
    const data = await shopifyRequest(query,{lines});
    const result = data.cartCreate;
    if (result.userErrors.length) throw new Error(result.userErrors[0].message);
    window.location.href = result.cart.checkoutUrl;
  } catch (error) { notify(error.message || "No se pudo iniciar el pago."); }
}

grid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const product = products.find(p => p.id === button.dataset.add);
  if (!product) return;
  if (!shopifyReady || !product.variantId) return notify("Catálogo de demostración: conecta Shopify para habilitar compras.");
  const found = cart.find(item => item.id === product.id);
  if (found) found.quantity += 1;
  else cart.push({id:product.id,title:product.title,price:product.price,variantId:product.variantId,quantity:1});
  renderCart(); notify(`${product.title} agregado al carrito.`);
});
document.querySelector("#cart-items").addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter(item => item.id !== button.dataset.remove); renderCart();
});
document.querySelector("#filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.toggle("active",chip === button));
  renderProducts();
});
document.querySelector("#product-search").addEventListener("input",renderProducts);
document.querySelector("#search-toggle").addEventListener("click",() => { document.querySelector("#product-search").focus(); document.querySelector("#catalogo").scrollIntoView({behavior:"smooth"}); });
document.querySelector("#open-cart").addEventListener("click",openCart);
document.querySelector("#close-cart").addEventListener("click",closeCart);
document.querySelector("#drawer-backdrop").addEventListener("click",closeCart);
document.querySelector("#checkout-button").addEventListener("click",createCheckout);
document.querySelector("#year").textContent = new Date().getFullYear();
renderProducts(); renderCart();
if (shopifyReady) {
  loadShopifyProducts().catch(error => { status.textContent = "No se pudo cargar Shopify. Revisa la configuración de la tienda."; notify(error.message); });
} else {
  status.textContent = "Vista de demostración. Configura Shopify para cargar productos y habilitar el pago.";
}