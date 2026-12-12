$(function(){
  const products = window.GRAND_PHARM_PRODUCTS || [];
  const categories = ["Barchasi", ...new Set(products.map(p=>p.category))];
  const icons = {"Og‘riq qoldiruvchi":"💊","Yurak-qon tomir":"💚","Ovqat hazm qilish":"🌿","Allergiyaga qarshi":"🌼","Yo‘tal vositalari":"🍃","Tomoq vositalari":"🫖","Burun vositalari":"💧","Vitaminlar":"🍊","Teri parvarishi":"🧴","Antiseptiklar":"✚","Tibbiy buyumlar":"🩺","Bolalar mahsulotlari":"🧸","Ampulalar va eritmalar":"💉","Gigiyena":"🫧","Ko‘z parvarishi":"👁️","Quloq parvarishi":"🔔","Birinchi yordam":"➕"};
  let activeCategory="Barchasi", searchTerm="", showSale=false, visibleCount=12;
  let cart = {};
  const money=n=>new Intl.NumberFormat("uz-UZ").format(n)+" so‘m";
  function renderCategories(){
    const top = categories.slice(1,7);
    $("#categoryGrid").html(top.map(c=>`<button class="category-card" data-category="${c}"><span class="category-icon">${icons[c]||"✚"}</span><b>${c}</b><small>${products.filter(p=>p.category===c).length} ta mahsulot</small></button>`).join(""));
  }
  function renderFilters(){
    $("#filterRow").html(categories.map(c=>`<button class="filter-chip ${c===activeCategory?"active":""}" data-category="${c}">${c}</button>`).join("")+`<button class="filter-chip ${showSale?"active":""}" data-sale="true">🔥 Chegirmalar</button>`);
  }
  function getFiltered(){
    let list=products.filter(p=>(activeCategory==="Barchasi"||p.category===activeCategory)&&(!showSale||p.sale)&&(`${p.name} ${p.category}`.toLowerCase().includes(searchTerm)));
    const sort=$("#sortSelect").val();
    if(sort==="low") list.sort((a,b)=>(a.sale||a.price)-(b.sale||b.price));
    if(sort==="high") list.sort((a,b)=>(b.sale||b.price)-(a.sale||a.price));
    return list;
  }
  function renderProducts(){
    const list=getFiltered(), shown=list.slice(0,visibleCount);
    $("#productCount").text(list.length+" ta mahsulot");
    $("#productGrid").html(shown.map((p,i)=>`<article class="product-card" style="animation-delay:${(i%12)*35}ms"><div class="product-image"><img loading="lazy" src="${p.image}" alt="${p.name} rasmi" onerror="this.src='https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600'">${p.sale?`<span class="sale-tag">−15% CHEGIRMA</span>`:""}</div><div class="product-info"><span class="product-category">${p.category}</span><h3>${p.name}</h3><div class="price-row"><div><div class="price">${money(p.sale||p.price)}</div>${p.sale?`<div class="old-price">${money(p.price)}</div>`:""}</div><button class="add-btn" data-add="${p.id}" aria-label="Savatchaga qo‘shish">+</button></div></div></article>`).join("")||`<p>Qidiruv bo‘yicha mahsulot topilmadi.</p>`);
    $("#loadMore").toggle(list.length>visibleCount);
  }
  function updateCart(){
    const entries=Object.values(cart), count=entries.reduce((s,x)=>s+x.qty,0), total=entries.reduce((s,x)=>s+(x.product.sale||x.product.price)*x.qty,0);
    $("#cartCount,#drawerCount").text(count);
    $("#cartTotal").text(money(total));
    if(!entries.length){$("#cartItems").html(`<div class="empty-cart">🛒<b>Savatcha hozircha bo‘sh</b><span>Katalogdan mahsulot tanlang.</span></div>`);return;}
    $("#cartItems").html(entries.map(({product:p,qty})=>`<div class="cart-item"><img src="${p.image}" alt=""><div><b>${p.name}</b><small>${money(p.sale||p.price)}</small><div class="qty"><button data-qty="${p.id}" data-delta="-1">−</button><span>${qty}</span><button data-qty="${p.id}" data-delta="1">+</button></div></div><strong>${money((p.sale||p.price)*qty)}</strong></div>`).join(""));
  }
  function toast(msg){$("#toast").text(msg).addClass("show");setTimeout(()=>$("#toast").removeClass("show"),2200);}
  function openCart(){$("#cartOverlay").addClass("show");$("#cartDrawer").addClass("open");}
  function closeCart(){$("#cartOverlay").removeClass("show");$("#cartDrawer").removeClass("open");}
  renderCategories();renderFilters();renderProducts();updateCart();
  $(document).on("click","[data-category]",function(){activeCategory=$(this).data("category");showSale=false;visibleCount=12;renderFilters();renderProducts();$("#catalog")[0].scrollIntoView({behavior:"smooth"});});
  $(document).on("click","[data-sale]",function(){showSale=!showSale;activeCategory="Barchasi";visibleCount=12;renderFilters();renderProducts();});
  $(document).on("click","[data-filter-sale]",function(e){e.preventDefault();showSale=true;activeCategory="Barchasi";renderFilters();renderProducts();$("#catalog")[0].scrollIntoView({behavior:"smooth"});});
  $("#searchInput").on("input",function(){searchTerm=$(this).val().toLowerCase().trim();visibleCount=12;renderProducts();});
  $("#sortSelect").on("change",renderProducts);
  $("#loadMore").on("click",function(){visibleCount+=12;renderProducts();});
  $(document).on("click","[data-add]",function(){const p=products.find(x=>x.id===Number($(this).data("add")));if(!cart[p.id])cart[p.id]={product:p,qty:0};cart[p.id].qty++;updateCart();toast("Mahsulot savatchaga qo‘shildi");$(this).addClass("added");setTimeout(()=>$(this).removeClass("added"),400);});
  $(document).on("click","[data-qty]",function(){const id=$(this).data("qty"),delta=Number($(this).data("delta"));cart[id].qty+=delta;if(cart[id].qty<=0)delete cart[id];updateCart();});
  $("#openCart").on("click",openCart);$("#closeCart,#cartOverlay").on("click",closeCart);
  $("#checkoutBtn").on("click",function(){if(!Object.keys(cart).length){toast("Avval savatchaga mahsulot qo‘shing");return;}closeCart();$("#orderModal").addClass("show");});
  $("#closeModal,#orderModal").on("click",function(e){if(e.target===this||e.target.id==="closeModal")$("#orderModal").removeClass("show");});
  $("#orderForm").on("submit",function(e){e.preventDefault();toast("Demo buyurtma qabul qilindi. Backend ulanmagan.");$("#orderModal").removeClass("show");this.reset();cart={};updateCart();});
  $(".mobile-menu").on("click",function(){$(".nav").toggleClass("open");});
  $(".nav a").on("click",function(){$(".nav").removeClass("open");});
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target);}}),{threshold:.12});
  document.querySelectorAll(".section-heading,.trust-strip,.inside-copy,.service-grid article,.branch-card").forEach(el=>{el.classList.add("reveal");observer.observe(el);});
});