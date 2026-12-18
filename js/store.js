const CATEGORIES=['Gift Sets','DIY Kits','Custom Sets','Trinket Trays','Best Sellers','Birthday Gifts','Return Gifts','Personalized Gifts'];
const icons={'Gift Sets':'🎁','DIY Kits':'🎨','Custom Sets':'💝','Trinket Trays':'🌼','Best Sellers':'⭐','Birthday Gifts':'🎂','Return Gifts':'🎀','Personalized Gifts':'💌'};
const PAGE_SIZE=8;const CART_KEY='gifting-lamp-cart';const $=s=>document.querySelector(s);let products=[];let currentFilter='All';let currentPage=1;
function getCart(){try{const value=JSON.parse(localStorage.getItem(CART_KEY)||'[]');return Array.isArray(value)?value:[]}catch{return[]}}
function saveCart(cart){localStorage.setItem(CART_KEY,JSON.stringify(cart));renderCart()}
function cartPrice(value){const number=Number(String(value||'').replace(/[^0-9.]/g,''));return Number.isFinite(number)?number:0}
function cartMoney(value){return value?`Rs ${value.toLocaleString('en-IN')}`:'Price on request'}
function addToCart(id){const product=products.find(item=>String(item.id||item.name)===String(id));if(!product)return;const cart=getCart();const existing=cart.find(item=>item.id===String(id));if(existing)existing.quantity+=1;else cart.push({id:String(id),name:product.name,price:product.price,image:(product.images&&product.images[0])||product.image||'',quantity:1});saveCart(cart);document.querySelector('.cart-drawer')?.classList.add('is-open');document.querySelector('.cart-overlay')?.classList.add('is-visible')}
function updateCart(id,change){const cart=getCart().map(item=>item.id===id?{...item,quantity:item.quantity+change}:item).filter(item=>item.quantity>0);saveCart(cart)}
function renderCart(){const cart=getCart();const count=cart.reduce((sum,item)=>sum+item.quantity,0);const total=cart.reduce((sum,item)=>sum+cartPrice(item.price)*item.quantity,0);const badge=document.querySelector('.cart-count');if(badge){badge.textContent=count;badge.hidden=!count}const list=document.querySelector('.cart-items');if(!list)return;list.innerHTML=cart.length?cart.map(item=>`<div class="cart-item"><div class="cart-item-image">${item.image?`<img src="${escapeHtml(item.image)}" alt="">`:'✿'}</div><div class="cart-item-copy"><strong>${escapeHtml(item.name)}</strong><span>${cartMoney(cartPrice(item.price))}</span><div class="cart-item-controls"><button type="button" data-cart-minus="${escapeHtml(item.id)}" aria-label="Remove one ${escapeHtml(item.name)}">−</button><span>${item.quantity}</span><button type="button" data-cart-plus="${escapeHtml(item.id)}" aria-label="Add one ${escapeHtml(item.name)}">+</button></div></div><strong class="cart-item-total">${cartMoney(cartPrice(item.price)*item.quantity)}</strong></div>`).join(''):'<p class="cart-empty">Your cart is waiting for a little lovely thing. ✿</p>';const subtotal=document.querySelector('.cart-subtotal-value');if(subtotal)subtotal.textContent=cartMoney(total)}
function initCart(){const header=document.querySelector('.site-header');if(!header||document.querySelector('.cart-toggle'))return;header.insertAdjacentHTML('beforeend','<button class="cart-toggle" type="button" aria-label="Open shopping cart" aria-controls="cart-drawer">Cart <span class="cart-count" hidden>0</span></button>');document.body.insertAdjacentHTML('beforeend','<div class="cart-overlay" data-cart-close></div><aside class="cart-drawer" id="cart-drawer" aria-label="Shopping cart"><div class="cart-head"><div><span class="eyebrow">YOUR LITTLE BAG</span><h2>Your cart</h2></div><button class="cart-close" type="button" data-cart-close aria-label="Close shopping cart">×</button></div><div class="cart-items"></div><div class="cart-foot"><div><span>Subtotal</span><strong class="cart-subtotal-value">Rs 0</strong></div><button class="button button-dark cart-checkout" type="button" disabled>Checkout coming soon</button><small>We’ll add secure checkout here next.</small></div></aside>');renderCart()}
function setLoading(loading){document.querySelectorAll('#catalogue-loading').forEach(node=>node.hidden=!loading)}
async function loadProducts(){setLoading(true);try{const r=await fetch('data/products.json',{cache:'reload'});if(r.ok){const d=await r.json();products=Array.isArray(d)?d:[]}}catch(e){console.warn('Could not load catalogue',e)}render();setLoading(false)}
function collectionCard(c){const match=c==='Best Sellers'?products.find(p=>p.featured&&((p.images&&p.images[0])||p.image)):products.find(p=>p.category===c&&((p.images&&p.images[0])||p.image));const cover=match?.images?.[0]||match?.image;const status=match?'EXPLORE COLLECTION':'COMING SOON';return `<a class="collection-card${match?'':' collection-card-coming-soon'}" href="products.html?category=${encodeURIComponent(c)}" aria-label="${escapeHtml(c)}${match?' collection':' — coming soon'}">${cover?`<img class="collection-bg" src="${escapeHtml(cover)}" alt="" loading="lazy" decoding="async">`:''}<span class="collection-icon" aria-hidden="true">${icons[c]||'✿'}</span><div><h3>${escapeHtml(c)}</h3><span>${status}</span></div>${match?'<b class="go" aria-hidden="true">↗</b>':'<b class="go collection-soon-mark" aria-hidden="true">✦</b>'}</a>`}
function productCard(p){
  const photos=Array.isArray(p.images)&&p.images.length?p.images:(p.image?[p.image]:[]);
  const cover=photos[0];
  const productUrl=`product.html?id=${encodeURIComponent(p.id||p.name)}`;
  const image=cover?`<img src="${cover}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async">`:`<div class="no-photo">✿</div>`;
  return `<article class="product-card">
    <a class="product-image product-image-link" href="${productUrl}" aria-label="View ${escapeHtml(p.name)} details">
      ${image}
      <span class="product-tag">${escapeHtml(p.category||'A little lovely')}</span>
      ${photos.length>1?`<span class="photo-count">${photos.length} PHOTOS ↗</span>`:''}
    </a>
    <div class="product-info"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||'Thoughtfully made, just for you.')}</p><div class="product-meta"><span>${p.price?escapeHtml(formatRegularPrice(p.price)):'Made with love'}</span>${p.featured?'<span class="price">✦ LOVED</span>':''}</div><button class="add-to-cart" type="button" data-add-to-cart="${escapeHtml(p.id||p.name)}">Add to cart <span>＋</span></button></div>
  </article>`
}
function render(){
  const cg=$('#collection-grid');
  if(cg)cg.innerHTML=CATEGORIES.map(collectionCard).join('');
  const featuredGrid=$('#featured-grid');
  if(featuredGrid){
    const featured=products.filter(p=>p.featured||p.category==='Best Sellers').slice(0,4);
    featuredGrid.innerHTML=featured.length?featured.map(productCard).join(''):'<div class="empty-state">Our favourite finds are being wrapped up. Check back soon! ✿</div>';
  }
  const filters=$('#filters');
  if(!filters)return;
  filters.innerHTML='<button class="filter active" data-filter="All">Everything</button>'+CATEGORIES.map(c=>`<button class="filter" data-filter="${c}">${c}</button>`).join('');
  const requestedCategory=new URLSearchParams(location.search).get('category');
  const initialFilter=CATEGORIES.includes(requestedCategory)?requestedCategory:'All';
  filters.querySelectorAll('button[data-filter]').forEach(button=>button.classList.toggle('active',button.dataset.filter===initialFilter));
  currentFilter=initialFilter;currentPage=Math.max(1,Number(new URLSearchParams(location.search).get('page'))||1);renderAll(currentFilter,currentPage);
  filters.addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));currentFilter=b.dataset.filter;currentPage=1;renderAll(currentFilter,currentPage)});
  $('#pagination')?.addEventListener('click',e=>{const button=e.target.closest('button[data-page]');if(!button)return;currentPage=Number(button.dataset.page);renderAll(currentFilter,currentPage);document.querySelector('#all-products')?.scrollIntoView({behavior:'smooth',block:'start'})});
}

function renderAll(filter,page=1){
  const grid=$('#all-grid');
  if(!grid)return;
  const list=filter==='All'?products:filter==='Best Sellers'?products.filter(p=>p.featured):products.filter(p=>p.category===filter);
  const start=(page-1)*PAGE_SIZE;const visible=list.slice(start,start+PAGE_SIZE);
  if(filter==='All'){
    grid.classList.add('all-products-categorized');
    const sections=CATEGORIES.map(category=>{const categoryList=visible.filter(p=>p.category===category);return categoryList.length?`<section class="category-row"><div class="category-row-heading"><h3>${icons[category]||'✿'} ${escapeHtml(category)}</h3><span>${categoryList.length} shown</span></div><div class="product-grid">${categoryList.map(productCard).join('')}</div></section>`:''}).join('');
    const uncategorized=visible.filter(p=>!CATEGORIES.includes(p.category));
    const extra=uncategorized.length?`<section class="category-row"><div class="category-row-heading"><h3>✿ More lovely things</h3></div><div class="product-grid">${uncategorized.map(productCard).join('')}</div></section>`:'';
    grid.innerHTML=sections+extra||'<div class="empty-state">Nothing in the collection just yet. Lovely things are on the way! ✿</div>';
  } else {
    grid.classList.remove('all-products-categorized');
    grid.innerHTML=visible.length?visible.map(productCard).join(''):`<div class="empty-state coming-soon-state"><strong>${escapeHtml(filter)}</strong><br>Coming soon — lovely things are on the way! ✿</div>`;
  }
  renderPagination(list.length,page);
}
function renderPagination(total,page){const pagination=$('#pagination');if(!pagination)return;const pages=Math.ceil(total/PAGE_SIZE);if(pages<2){pagination.innerHTML='';return}const buttons=[];if(page>1)buttons.push(`<button class="page-button" data-page="${page-1}" aria-label="Previous page">←</button>`);for(let number=1;number<=pages;number++)buttons.push(`<button class="page-button${number===page?' active':''}" data-page="${number}" aria-current="${number===page?'page':'false'}">${number}</button>`);if(page<pages)buttons.push(`<button class="page-button" data-page="${page+1}" aria-label="Next page">→</button>`);pagination.innerHTML=buttons.join('')}
function escapeHtml(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function formatRegularPrice(value){const text=String(value||'').trim();return text&&!/(₹|\brs\.?\b)/i.test(text)?`${text} Rs`:text}
$('#year').textContent=new Date().getFullYear();document.querySelector('.menu-toggle')?.addEventListener('click',()=>document.querySelector('.site-header').classList.toggle('nav-open'));
initCart();
document.addEventListener('click',event=>{
  const add=event.target.closest('[data-add-to-cart]');
  if(add){event.preventDefault();addToCart(add.dataset.addToCart);return}
  const plus=event.target.closest('[data-cart-plus]');if(plus){updateCart(plus.dataset.cartPlus,1);return}
  const minus=event.target.closest('[data-cart-minus]');if(minus){updateCart(minus.dataset.cartMinus,-1);return}
  if(event.target.closest('.cart-toggle')){document.querySelector('.cart-drawer')?.classList.add('is-open');document.querySelector('.cart-overlay')?.classList.add('is-visible');return}
  if(event.target.closest('[data-cart-close]')){document.querySelector('.cart-drawer')?.classList.remove('is-open');document.querySelector('.cart-overlay')?.classList.remove('is-visible')}
});
loadProducts();

// Product detail gallery controls.
document.addEventListener('click', event => {
  const button = event.target.closest('[data-detail-prev], [data-detail-next], [data-detail-dot]');
  if (!button) return;
  const gallery = document.querySelector('[data-detail-gallery]');
  if (!gallery) return;
  const count = gallery.querySelectorAll('img').length;
  let index = Math.round(gallery.scrollLeft / Math.max(gallery.clientWidth, 1));
  if (button.hasAttribute('data-detail-prev')) index = (index - 1 + count) % count;
  else if (button.hasAttribute('data-detail-next')) index = (index + 1) % count;
  else index = Number(button.dataset.detailDot);
  gallery.scrollTo({left:index*gallery.clientWidth,behavior:'smooth'});
});
document.addEventListener('scroll', event => {
  const gallery=event.target;
  if(!gallery.matches?.('[data-detail-gallery]')) return;
  const index=Math.round(gallery.scrollLeft/Math.max(gallery.clientWidth,1));
  document.querySelectorAll('[data-detail-dot]').forEach((dot,i)=>{
    dot.classList.toggle('active',i===index);
    dot.setAttribute('aria-current',i===index?'true':'false');
  });
},true);

// Render the standalone product page when product.html is opened.
async function renderProductDetail(){
  const root=document.querySelector('#product-detail');
  if(!root) return;
  let data=products;
  if(!data.length){try{const r=await fetch('data/products.json',{cache:'no-store'});if(r.ok)data=await r.json()}catch{}}
  const key=new URLSearchParams(location.search).get('id');
  const product=data.find(p=>String(p.id||p.name)===key);
  if(!product){root.innerHTML='<div class="detail-not-found"><h1>We couldn’t find that lovely.</h1><a class="button" href="products.html">Back to all gifts</a></div>';return}
  const photos=Array.isArray(product.images)&&product.images.length?product.images:(product.image?[product.image]:[]);
  const gallery=photos.length?`<div class="detail-gallery-wrap">
    <div class="detail-gallery" data-detail-gallery>${photos.map((src,i)=>`<img src="${src}" alt="${escapeHtml(product.name)} — photo ${i+1}" ${i?'loading="lazy"':''}>`).join('')}</div>
    ${photos.length>1?`<button class="detail-arrow detail-prev" type="button" aria-label="Previous image" data-detail-prev>‹</button><button class="detail-arrow detail-next" type="button" aria-label="Next image" data-detail-next>›</button><div class="detail-dots">${photos.map((_,i)=>`<button class="detail-dot${i===0?' active':''}" type="button" aria-label="Show image ${i+1}" aria-current="${i===0?'true':'false'}" data-detail-dot="${i}"></button>`).join('')}</div>`:''}
  </div>`:'<div class="detail-no-photo">✿ Photo coming soon</div>';
  root.innerHTML=`<div class="product-detail-layout">
    <div class="detail-visual">${gallery}${photos.length>1?`<p class="detail-photo-hint">Swipe to explore all ${photos.length} photos</p>`:''}</div>
    <div class="detail-copy"><a class="back-link" href="products.html">← Back to collection</a><span class="eyebrow">${escapeHtml(product.category||'A little lovely')}</span><h1>${escapeHtml(product.name)}</h1>${product.featured?'<span class="detail-featured">✦ CUSTOMER FAVOURITE</span>':''}<div class="detail-price">${product.price?escapeHtml(product.price):'Made with love'}</div><p class="detail-description">${escapeHtml(product.description||'Thoughtfully made, just for you.')}</p><div class="detail-note">A thoughtful little something, made to bring a smile. ♡</div><button class="button button-dark detail-add-to-cart" type="button" data-add-to-cart="${escapeHtml(product.id||product.name)}">Add to cart <span>＋</span></button><a class="button detail-back-button" href="products.html">Explore more gifts ↗</a></div>
  </div>`;
  document.title=`${product.name} | The Gifting Lamp`;
}
if(document.querySelector('#product-detail')) renderProductDetail();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});

// Add optional bulk pricing and same-category recommendations after the core detail view loads.
async function enhanceProductDetail(){
  const root=document.querySelector('#product-detail');
  if(!root)return;
  let data=products;
  if(!data.length){try{const response=await fetch('data/products.json',{cache:'no-store'});if(response.ok)data=await response.json()}catch{return}}
  const key=new URLSearchParams(location.search).get('id');
  const product=data.find(p=>String(p.id||p.name)===key);
  if(!product)return;
  let attempts=0;
  while(!root.querySelector('.product-detail-layout')&&attempts<50){await new Promise(resolve=>setTimeout(resolve,50));attempts++}
  const price=root.querySelector('.detail-price');
  if(price){price.outerHTML=`<div class="detail-prices"><div class="detail-price-option"><span>Regular price</span><strong>${product.price?escapeHtml(formatRegularPrice(product.price)):'Made with love'}</strong></div>${product.bulkPrice?`<div class="detail-price-option detail-bulk-price"><span>Bulk price</span><strong>${escapeHtml(product.bulkPrice)}</strong><small>Ask us about larger quantities</small></div>`:''}</div>`}
  const related=data.filter(candidate=>candidate.id!==product.id&&candidate.category===product.category).slice(0,4);
  if(!related.length||root.querySelector('.related-section'))return;
  root.insertAdjacentHTML('beforeend',`<section class="related-section"><div class="section-heading"><div><span class="eyebrow">MORE TO LOVE</span><h2>You may <em>like.</em></h2></div><a class="text-link" href="products.html?category=${encodeURIComponent(product.category||'')}">See the collection ↗</a></div><div class="product-grid related-grid">${related.map(productCard).join('')}</div></section>`);
}
if(document.querySelector('#product-detail')) enhanceProductDetail();
