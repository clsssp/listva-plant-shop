const plants = [
  {id:1,name:'Монстера',category:'Комнатное',light:'Полутень',care:'Простой',water:'Умеренный',price:1490,badge:'ПОПУЛЯРНОЕ',tone:'green',popularity:1,leaf:'monster'},
  {id:2,name:'Спатифиллум',category:'Комнатное',light:'Полутень',care:'Средний',water:'Частый',price:990,badge:'НОВИНКА',tone:'pink',popularity:2,leaf:'flower'},
  {id:3,name:'Фикус',category:'Комнатное',light:'Солнце',care:'Простой',water:'Умеренный',price:1850,badge:'НОВИНКА',tone:'sand',popularity:3,leaf:'ficus'},
  {id:4,name:'Сансевиерия',category:'Комнатное',light:'Тень',care:'Простой',water:'Редкий',price:790,badge:'',tone:'sand',popularity:4,leaf:'snake'},
  {id:5,name:'Орхидея',category:'Цветущее',light:'Солнце',care:'Сложный',water:'Умеренный',price:2100,badge:'',tone:'lilac',popularity:5,leaf:'orchid'},
  {id:6,name:'Драцена',category:'Декоративное',light:'Полутень',care:'Простой',water:'Редкий',price:1250,badge:'',tone:'green',popularity:6,leaf:'dracaena'},
  {id:7,name:'Лаванда',category:'Садовое',light:'Солнце',care:'Средний',water:'Редкий',price:650,badge:'',tone:'lilac',popularity:7,leaf:'flower'},
  {id:8,name:'Папоротник',category:'Комнатное',light:'Тень',care:'Средний',water:'Частый',price:890,badge:'',tone:'green',popularity:8,leaf:'fern'},
  {id:9,name:'Герань',category:'Цветущее',light:'Солнце',care:'Простой',water:'Умеренный',price:540,badge:'',tone:'pink',popularity:9,leaf:'flower'},
  {id:10,name:'Замиокулькас',category:'Комнатное',light:'Тень',care:'Простой',water:'Редкий',price:1390,badge:'НЕПРИХОТЛИВОЕ',tone:'green',popularity:10,leaf:'ficus',image:'https://images.unsplash.com/photo-1614594895304-fe7116ac3b58?auto=format&fit=crop&w=700&q=85'},
  {id:11,name:'Пилея',category:'Комнатное',light:'Полутень',care:'Простой',water:'Умеренный',price:890,badge:'МИНИАТЮРНАЯ',tone:'sand',popularity:11,leaf:'ficus',image:'https://images.unsplash.com/photo-1596536557923-4d4bd6294f79?auto=format&fit=crop&w=700&q=85'},
  {id:12,name:'Антуриум',category:'Цветущее',light:'Полутень',care:'Средний',water:'Умеренный',price:1690,badge:'ЯРКИЙ АКЦЕНТ',tone:'pink',popularity:12,leaf:'flower',image:'https://images.unsplash.com/photo-1743428634977-01e54d19e93e?auto=format&fit=crop&w=700&q=85'}
];
const grid=document.querySelector('#products-grid'), searchInput=document.querySelector('#search-input'), sortSelect=document.querySelector('#sort-select'), priceRange=document.querySelector('#price-range'), resultsCount=document.querySelector('#results-count'), emptyState=document.querySelector('#empty-state'), cartCount=document.querySelector('#cart-count'), toast=document.querySelector('#toast');
const cartDrawer=document.querySelector('#cart-drawer'), cartBackdrop=document.querySelector('#cart-backdrop'), cartContent=document.querySelector('#cart-content'), cartFooter=document.querySelector('#cart-footer');
let cart=new Map(), favorites=new Set(), favoritesOnly=false, toastTimer, addedTimers=new Map();
function plantIllustration(kind){
  const flower='<g class="flower" transform="translate(65 34)"><circle r="5"/><ellipse cy="-10" ry="7" rx="4"/><ellipse cy="10" ry="7" rx="4"/><ellipse cx="-10" rx="7" ry="4"/><ellipse cx="10" rx="7" ry="4"/></g>';
  let leaves='';
  if(kind==='monster') leaves='<path class="leaf leaf-a" d="M65 100C12 78 12 25 55 10C83 40 80 74 65 100Z"/><path class="leaf leaf-b" d="M66 100C58 43 76 9 104 8C119 54 96 85 66 100Z"/><path class="leaf leaf-c" d="M65 100C89 62 124 66 132 91C111 117 85 114 65 100Z"/>';
  else if(kind==='snake') leaves='<path class="leaf leaf-b" d="M64 104C15 64 34 8 59 1C91 37 83 77 64 104Z"/><path class="leaf leaf-c" d="M65 103C82 72 119 69 132 94C112 121 85 119 65 103Z"/>';
  else if(kind==='flower'||kind==='orchid') leaves='<path class="leaf leaf-a" d="M65 104C18 78 24 25 53 12C81 43 80 78 65 104Z"/><path class="leaf leaf-b" d="M65 104C62 48 84 19 105 25C118 68 94 93 65 104Z"/>'+flower;
  else if(kind==='fern') leaves='<path class="leaf leaf-a" d="M65 105Q15 70 35 15Q78 48 65 105Z"/><path class="leaf leaf-b" d="M65 105Q110 58 99 10Q57 43 65 105Z"/><path class="leaf leaf-c" d="M65 105Q20 88 16 53Q55 62 65 105Z"/>';
  else leaves='<path class="leaf leaf-a" d="M65 105C20 80 20 24 54 8C83 43 80 79 65 105Z"/><path class="leaf leaf-b" d="M65 105C72 51 98 18 115 30C121 74 91 99 65 105Z"/>';
  return `<svg class="plant-drawing" viewBox="0 0 140 160" aria-hidden="true"><path class="stem" d="M65 110Q61 63 55 14M65 110Q85 56 105 30"/>${leaves}<path class="pot" d="M39 116h54l-5 35q-22 12-44 0Z"/><path class="pot-rim" d="M35 111h62v9H35z"/><path d="M48 127q18 7 37 0" fill="none" stroke="#edb49e" stroke-width="2"/></svg>`;
}
function checked(name){return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(x=>x.value)}
function matches(value,selected){return !selected.length||selected.includes(value)}
function price(value){return new Intl.NumberFormat('ru-RU').format(value)+' ₽'}
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2100)}
function renderProducts(){
 const query=searchInput.value.trim().toLocaleLowerCase('ru'), categories=checked('category'),lights=checked('light'),care=checked('care'),water=checked('water'),max=Number(priceRange.value);
 let items=plants.filter(p=>p.name.toLocaleLowerCase('ru').includes(query)&&matches(p.category,categories)&&matches(p.light,lights)&&matches(p.care,care)&&matches(p.water,water)&&p.price<=max&&(!favoritesOnly||favorites.has(p.id)));
 if(sortSelect.value==='price-asc')items.sort((a,b)=>a.price-b.price);else if(sortSelect.value==='price-desc')items.sort((a,b)=>b.price-a.price);else if(sortSelect.value==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'ru'));else items.sort((a,b)=>a.popularity-b.popularity);
 resultsCount.textContent=`Найдено растений: ${items.length}`;emptyState.hidden=items.length!==0;
 grid.innerHTML=items.map(p=>{const added=(cart.get(p.id)||0)>0;return `<article class="product-card ${added?'just-added':''}"><div class="product-visual ${p.tone}">${p.badge?`<span class="product-badge ${p.badge==='НОВИНКА'?'new':''}">${p.badge}</span>`:''}<button class="favorite-button ${favorites.has(p.id)?'active':''}" data-favorite="${p.id}" aria-label="Добавить ${p.name} в избранное">${favorites.has(p.id)?'♥':'♡'}</button>${plantIllustration(p.leaf)}${added?'<span class="added-label">✓ В корзине</span>':''}</div><div class="product-info"><h3>${p.name}</h3><p class="product-meta">${p.category} · ${p.light} · уход: ${p.care.toLowerCase()}</p><div class="product-bottom"><span class="product-price">${price(p.price)}</span><button class="add-button ${added?'added':''}" data-add="${p.id}" aria-label="Добавить ${p.name} в корзину">${added?'✓':'+'}</button></div></div></article>`}).join('');
}
document.addEventListener('change',e=>{if(e.target.matches('.filters input,#sort-select,#price-range')){if(e.target===priceRange)document.querySelector('#max-price-label').textContent=price(Number(priceRange.value));renderProducts()}});
searchInput.addEventListener('input',renderProducts);
grid.addEventListener('click',e=>{
 const fav=e.target.closest('[data-favorite]'),add=e.target.closest('[data-add]');
 if(fav){const id=Number(fav.dataset.favorite);favorites.has(id)?favorites.delete(id):favorites.add(id);renderProducts();notify(favorites.has(id)?'Добавлено в избранное':'Удалено из избранного')}
 if(add){
  const id=Number(add.dataset.add),p=plants.find(x=>x.id===id);
  cart.set(id,(cart.get(id)||0)+1);updateCartCount();renderProducts();renderCart();
  notify(`${p.name} добавлена в корзину`);
  const card=grid.querySelector(`[data-add="${id}"]`);
  if(card){card.classList.add('added');clearTimeout(addedTimers.get(id));addedTimers.set(id,setTimeout(()=>card.classList.remove('added'),900))}
 }
});
document.querySelector('#reset-filters').addEventListener('click',()=>{document.querySelectorAll('.filters input[type=checkbox]').forEach(x=>x.checked=false);priceRange.value=priceRange.max;document.querySelector('#max-price-label').textContent=price(5000);searchInput.value='';favoritesOnly=false;renderProducts()});
document.querySelector('#focus-search').addEventListener('click',()=>{document.querySelector('#catalog').scrollIntoView({behavior:'smooth'});setTimeout(()=>searchInput.focus(),350)});
document.querySelector('#show-favorites').addEventListener('click',()=>{favoritesOnly=!favoritesOnly;renderProducts();document.querySelector('#catalog').scrollIntoView({behavior:'smooth'});notify(favoritesOnly?'Показано избранное':'Показан весь каталог')});
function cartQuantity(){return [...cart.values()].reduce((sum,n)=>sum+n,0)}
function updateCartCount(){cartCount.textContent=cartQuantity()}
function renderCart(){
 const entries=[...cart.entries()].map(([id,qty])=>({plant:plants.find(p=>p.id===id),qty})).filter(x=>x.plant);
 const total=entries.reduce((sum,x)=>sum+x.plant.price*x.qty,0);
 document.querySelector('#cart-items-count').textContent=cartQuantity();
 cartFooter.hidden=entries.length===0;
 document.querySelector('#cart-total').textContent=price(total);
 if(!entries.length){
  cartContent.innerHTML=`<div class="cart-empty"><div class="empty-leaf">✿</div><h3>Корзина пока пуста</h3><p>Кажется, здесь ещё не поселился ни один зелёный друг.</p><button type="button" id="continue-shopping">Выбрать растение</button></div>`;
  return;
 }
 cartContent.innerHTML=entries.map(({plant:p,qty})=>`<article class="cart-line"><div class="cart-thumb ${p.tone}">${plantIllustration(p.leaf)}</div><div class="cart-line-info"><h3>${p.name}</h3><p>${p.category} · ${p.light}</p><strong>${price(p.price*qty)}</strong></div><div class="cart-line-actions"><div class="qty-control"><button data-qty="-1" data-id="${p.id}" aria-label="Уменьшить количество">−</button><span>${qty}</span><button data-qty="1" data-id="${p.id}" aria-label="Увеличить количество">+</button></div><button class="remove-item" data-remove="${p.id}">Удалить</button></div></article>`).join('');
}
function openCart(){
 renderCart();cartBackdrop.hidden=false;requestAnimationFrame(()=>cartBackdrop.classList.add('open'));
 cartDrawer.classList.add('open');cartDrawer.setAttribute('aria-hidden','false');document.body.classList.add('cart-open');
}
function closeCart(){
 cartDrawer.classList.remove('open');cartBackdrop.classList.remove('open');cartDrawer.setAttribute('aria-hidden','true');document.body.classList.remove('cart-open');
 setTimeout(()=>{if(!cartDrawer.classList.contains('open'))cartBackdrop.hidden=true},260);
}
document.querySelector('#show-cart').addEventListener('click',openCart);
document.querySelector('#close-cart').addEventListener('click',closeCart);
cartBackdrop.addEventListener('click',closeCart);
cartContent.addEventListener('click',e=>{
 const qty=e.target.closest('[data-qty]'),remove=e.target.closest('[data-remove]');
 if(qty){const id=Number(qty.dataset.id),next=(cart.get(id)||0)+Number(qty.dataset.qty);if(next<=0)cart.delete(id);else cart.set(id,next);updateCartCount();renderCart();renderProducts()}
 if(remove){cart.delete(Number(remove.dataset.remove));updateCartCount();renderCart();renderProducts();notify('Товар удалён из корзины')}
 if(e.target.closest('#continue-shopping')){closeCart();document.querySelector('#catalog').scrollIntoView({behavior:'smooth'})}
});
document.querySelector('#checkout-button').addEventListener('click',()=>notify('Оформление заказа скоро появится ♡'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cartDrawer.classList.contains('open'))closeCart()});
document.querySelector('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();const email=document.querySelector('#email-input');if(email.checkValidity()){document.querySelector('#form-message').textContent='Спасибо за подписку! Скоро увидимся в почте ♡';email.value='';}});
renderProducts();
