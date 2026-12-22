/* Aurea store — shared logic for all 5 pages. */
(function () {
  'use strict';

  var PRODUCTS = [
    {
      id: 'cup',
      name: 'Morning Cup',
      price: 24,
      category: 'table',
      meta: 'Stoneware · 320 ml',
      tone: '#efe3d3',
      shape: '#d96b3b',
      alt: false,
      desc: 'A rounded stoneware cup that holds warmth well. Glazed by hand, so each one is a little different.',
      points: ['Hand-glazed stoneware', 'Dishwasher and microwave safe', 'Holds 320 ml']
    },
    {
      id: 'lamp',
      name: 'Glow Lamp',
      price: 68,
      category: 'light',
      meta: 'Paper & ash wood',
      tone: '#e6e2d8',
      shape: '#b9a27b',
      alt: true,
      desc: 'A soft paper lamp that spreads a warm, even light. It sits well on a desk or a bedside table.',
      points: ['Warm 2700K light', 'FSC paper shade', 'Inline dimmer switch']
    },
    {
      id: 'bowl',
      name: 'Deep Bowl',
      price: 32,
      category: 'table',
      meta: 'Matte ceramic · 18 cm',
      tone: '#e3e7dd',
      shape: '#8a9a7b',
      alt: false,
      desc: 'A deep, matte bowl for soup, fruit or keys. Heavy enough to stay put, simple enough to fit anywhere.',
      points: ['Matte food-safe glaze', '18 cm across', 'Stackable shape']
    },
    {
      id: 'vase',
      name: 'Quiet Vase',
      price: 45,
      category: 'shelf',
      meta: 'Clay · 22 cm',
      tone: '#f0e4d6',
      shape: '#c98d6b',
      alt: false,
      desc: 'A tall clay vase with an uneven lip. It looks good with one stem, or none at all.',
      points: ['Raw clay outside, glazed inside', '22 cm tall', 'Watertight']
    },
    {
      id: 'tray',
      name: 'Shelf Tray',
      price: 38,
      category: 'shelf',
      meta: 'Oak wood · 30 cm',
      tone: '#e9e4d8',
      shape: '#9c7b55',
      alt: true,
      desc: 'A shallow oak tray for the shelf or the desk. It gathers small things and keeps them tidy.',
      points: ['Solid oak, oiled finish', '30 × 18 cm', 'Wipe clean with a damp cloth']
    }
  ];

  var STORAGE_KEY = 'aurea_cart_v1';
  var CART_EVENT = 'aurea:cart';

  /* ---------- Cart state ---------- */
  function readCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(cart) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) {}
    window.dispatchEvent(new CustomEvent(CART_EVENT));
  }

  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }

  function addToCart(id, qty) {
    var p = findProduct(id);
    if (!p) return;
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var cart = readCart();
    var found = false;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) { cart[i].qty += qty; found = true; break; }
    }
    if (!found) cart.push({ id: id, qty: qty });
    writeCart(cart);
    toast(p.name + ' added to cart');
    bumpBadge();
  }

  function setQty(id, qty) {
    var cart = readCart();
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        cart[i].qty = qty;
        if (cart[i].qty < 1) cart.splice(i, 1);
        break;
      }
    }
    writeCart(cart);
  }

  function removeItem(id) {
    var cart = readCart().filter(function (line) { return line.id !== id; });
    writeCart(cart);
  }

  function cartLines() {
    return readCart().map(function (line) {
      var p = findProduct(line.id);
      return p ? { product: p, qty: line.qty, total: p.price * line.qty } : null;
    }).filter(Boolean);
  }

  function cartCount() {
    return readCart().reduce(function (sum, line) { return sum + line.qty; }, 0);
  }

  function cartTotal() {
    return cartLines().reduce(function (sum, line) { return sum + line.total; }, 0);
  }

  function money(n) { return '$' + n.toFixed(0); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Shared UI ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function bumpBadge() {
    var badges = document.querySelectorAll('[data-cart-count]');
    for (var i = 0; i < badges.length; i++) {
      var b = badges[i];
      b.classList.remove('bump');
      void b.offsetWidth;
      b.classList.add('bump');
    }
  }

  function refreshBadges() {
    var n = cartCount();
    var badges = document.querySelectorAll('[data-cart-count]');
    for (var i = 0; i < badges.length; i++) badges[i].textContent = n;
  }

  /* ---------- Card markup ---------- */
  function cardHTML(p, index) {
    return '' +
      '<article class="card" style="--i:' + index + ';--tone:' + p.tone + ';--shape:' + p.shape + '" data-category="' + p.category + '">' +
        '<a class="card-art" href="product.html?id=' + p.id + '" aria-label="View ' + esc(p.name) + '">' +
          '<span class="shape' + (p.alt ? ' alt' : '') + '"></span>' +
        '</a>' +
        '<button class="card-add" type="button" data-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to cart">+</button>' +
        '<div class="card-body">' +
          '<div>' +
            '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
            '<p class="card-meta">' + esc(p.meta) + '</p>' +
          '</div>' +
          '<span class="card-price">' + money(p.price) + '</span>' +
        '</div>' +
      '</article>';
  }

  function renderGrid(el, list) {
    if (!el) return;
    el.innerHTML = list.map(cardHTML).join('');
  }

  /* ---------- Page renderers ---------- */
  function initHome() {
    renderGrid(document.getElementById('featuredGrid'), PRODUCTS);
  }

  function initShop() {
    var grid = document.getElementById('shopGrid');
    renderGrid(grid, PRODUCTS);
    var chips = document.querySelectorAll('[data-filter]');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        var filter = this.getAttribute('data-filter');
        for (var j = 0; j < chips.length; j++) chips[j].classList.remove('is-active');
        this.classList.add('is-active');
        var cards = grid.querySelectorAll('.card');
        for (var k = 0; k < cards.length; k++) {
          var show = filter === 'all' || cards[k].getAttribute('data-category') === filter;
          cards[k].classList.toggle('hide', !show);
          if (show) {
            cards[k].style.animation = 'none';
            void cards[k].offsetWidth;
            cards[k].style.animation = '';
            cards[k].style.animationDelay = (k * 45) + 'ms';
          }
        }
      });
    }
  }

  function initProduct() {
    var holder = document.getElementById('productDetail');
    if (!holder) return;
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id') || PRODUCTS[0].id;
    var p = findProduct(id) || PRODUCTS[0];
    document.title = p.name + ' — Aurea';

    holder.innerHTML = '' +
      '<div class="detail-art" style="--tone:' + p.tone + ';--shape:' + p.shape + '">' +
        '<span class="shape' + (p.alt ? ' alt' : '') + '"></span>' +
      '</div>' +
      '<div class="detail-info">' +
        '<p class="eyebrow">' + esc(p.meta) + '</p>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<p class="detail-desc">' + esc(p.desc) + '</p>' +
        '<p class="detail-price">' + money(p.price) + '</p>' +
        '<ul class="detail-list">' + p.points.map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
        '<div class="detail-actions">' +
          '<div class="qty" aria-label="Quantity">' +
            '<button type="button" data-qty="-1" aria-label="Decrease quantity">−</button>' +
            '<output id="qtyOut" aria-live="polite">1</output>' +
            '<button type="button" data-qty="1" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button class="btn btn-primary magnetic" type="button" id="addDetail" data-add="' + p.id + '">Add to cart</button>' +
        '</div>' +
      '</div>';

    var qty = 1;
    var out = document.getElementById('qtyOut');
    var qtyBox = holder.querySelector('.qty');
    qtyBox.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-qty]');
      if (!btn) return;
      qty = Math.max(1, Math.min(9, qty + parseInt(btn.getAttribute('data-qty'), 10)));
      out.textContent = qty;
    });
    document.getElementById('addDetail').addEventListener('click', function () {
      addToCart(p.id, qty);
    });
  }

  function renderCart() {
    var view = document.getElementById('cartView');
    if (!view) return;
    var lines = cartLines();
    if (!lines.length) {
      view.innerHTML = '' +
        '<div class="empty reveal in">' +
          '<h2>Your cart is empty</h2>' +
          '<p>Add a piece from the shop and it will show up here.</p>' +
          '<a class="btn btn-primary" href="shop.html">Go to the shop</a>' +
        '</div>';
      return;
    }
    view.innerHTML = '' +
      '<div class="cart-list">' +
        lines.map(function (line) {
          var p = line.product;
          return '' +
            '<div class="cart-row" data-id="' + p.id + '">' +
              '<a class="cart-thumb" href="product.html?id=' + p.id + '" style="--tone:' + p.tone + ';--shape:' + p.shape + '">' +
                '<span class="shape' + (p.alt ? ' alt' : '') + '"></span>' +
              '</a>' +
              '<div>' +
                '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
                '<p class="card-meta">' + money(p.price) + ' each</p>' +
                '<div class="row-controls">' +
                  '<div class="qty" aria-label="Quantity for ' + esc(p.name) + '">' +
                    '<button type="button" data-step="-1" aria-label="Decrease quantity">−</button>' +
                    '<output aria-live="polite">' + line.qty + '</output>' +
                    '<button type="button" data-step="1" aria-label="Increase quantity">+</button>' +
                  '</div>' +
                  '<button class="remove" type="button" data-remove>Remove</button>' +
                '</div>' +
              '</div>' +
              '<span class="line-price">' + money(line.total) + '</span>' +
            '</div>';
        }).join('') +
      '</div>' +
      '<div class="cart-total"><span>Total</span><strong>' + money(cartTotal()) + '</strong></div>' +
      '<div class="cart-actions">' +
        '<a class="btn btn-primary magnetic" href="checkout.html">Go to checkout</a>' +
        '<a class="btn btn-ghost" href="shop.html">Keep shopping</a>' +
      '</div>';
  }

  function renderCheckoutSummary() {
    var box = document.getElementById('checkoutSummary');
    if (!box) return;
    var lines = cartLines();
    if (!lines.length) {
      box.innerHTML = '<p class="form-note">Your cart is empty. <a class="text-link" href="shop.html">Pick something first →</a></p>';
      return;
    }
    box.innerHTML = lines.map(function (line) {
      return '<div class="summary-row"><span>' + esc(line.product.name) + ' × ' + line.qty + '</span><span>' + money(line.total) + '</span></div>';
    }).join('') +
      '<div class="summary-row"><span>Shipping</span><span>Free</span></div>' +
      '<div class="summary-row total"><span>Total</span><span>' + money(cartTotal()) + '</span></div>';
  }

  function initCheckout() {
    var form = document.getElementById('checkoutForm');
    if (!form) return;
    var note = document.getElementById('formNote');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!cartLines().length) {
        note.textContent = 'Your cart is empty. Add a product first.';
        note.className = 'form-note err';
        return;
      }
      var fields = form.querySelectorAll('input');
      var ok = true;
      for (var i = 0; i < fields.length; i++) {
        var valid = fields[i].checkValidity() && fields[i].value.trim() !== '';
        fields[i].classList.toggle('invalid', !valid);
        if (!valid) ok = false;
      }
      if (!ok) {
        note.textContent = 'Please fill in all fields with valid details.';
        note.className = 'form-note err';
        return;
      }
      writeCart([]);
      form.reset();
      note.textContent = 'Thank you. Your order is placed.';
      note.className = 'form-note ok';
      toast('Order placed. Thank you!');
      renderCheckoutSummary();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < els.length; i++) els[i].classList.add('in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  /* ---------- Header + mobile menu ---------- */
  function initHeader() {
    var header = document.getElementById('header');
    var onScroll = function () {
      if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var btn = document.getElementById('menuBtn');
    var nav = document.getElementById('nav');
    if (btn && nav) {
      btn.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      nav.addEventListener('click', function (e) {
        if (e.target.tagName === 'A' || e.target.closest('a')) {
          nav.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /* ---------- Gentle parallax + magnetic buttons ---------- */
  function initMotion() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;

    var floats = document.querySelectorAll('[data-float]');
    var ticking = false;
    function applyFloat() {
      var y = window.scrollY;
      for (var i = 0; i < floats.length; i++) {
        var amount = parseFloat(floats[i].getAttribute('data-float')) || 0;
        floats[i].style.transform = 'translate3d(0,' + (y * amount).toFixed(1) + 'px,0)';
      }
      ticking = false;
    }
    if (floats.length && window.matchMedia('(min-width: 861px)').matches) {
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(applyFloat); }
      }, { passive: true });
    }

    var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;
    var mags = document.querySelectorAll('.magnetic');
    for (var m = 0; m < mags.length; m++) {
      (function (el) {
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect();
          var dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
          var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
          el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
        });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
      })(mags[m]);
    }
  }

  /* ---------- Count-up stats ---------- */
  function initCounters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function run(el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduce) { el.textContent = target; return; }
      var start = null;
      var dur = 1400;
      function tick(ts) {
        if (!start) start = ts;
        var t = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < els.length; i++) run(els[i]);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  /* ---------- Global events ---------- */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      addToCart(add.getAttribute('data-add'), 1);
      return;
    }
    var step = e.target.closest('[data-step]');
    if (step) {
      var row = step.closest('.cart-row');
      if (!row) return;
      var id = row.getAttribute('data-id');
      var cur = 0;
      var cart = readCart();
      for (var i = 0; i < cart.length; i++) if (cart[i].id === id) cur = cart[i].qty;
      setQty(id, cur + parseInt(step.getAttribute('data-step'), 10));
      return;
    }
    var rm = e.target.closest('[data-remove]');
    if (rm) {
      var r = rm.closest('.cart-row');
      if (!r) return;
      var rid = r.getAttribute('data-id');
      r.classList.add('removing');
      setTimeout(function () { removeItem(rid); }, 280);
    }
  });

  window.addEventListener(CART_EVENT, function () {
    refreshBadges();
    if (document.body.getAttribute('data-page') === 'cart') renderCart();
    if (document.body.getAttribute('data-page') === 'checkout') renderCheckoutSummary();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) window.dispatchEvent(new CustomEvent(CART_EVENT));
  });

  /* ---------- Boot ---------- */
  function init() {
    var page = document.body.getAttribute('data-page');
    if (page === 'home') initHome();
    if (page === 'shop') initShop();
    if (page === 'product') initProduct();
    if (page === 'cart') renderCart();
    if (page === 'checkout') { renderCheckoutSummary(); initCheckout(); }
    refreshBadges();

    initHeader();
    initReveal();
    initMotion();
    initCounters();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
