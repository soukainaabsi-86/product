
// script.js
// Global error handling
window.onerror = function(message, source, lineno, colno, error) {
    alert("An error occurred: " + message);
    return true;
};
window.onunhandledrejection = function(event) {
    alert("Unhandled rejection: " + event.reason);
};

// Visit counter using localStorage
function updateVisitCounter() {
    try {
        let count = localStorage.getItem("visitCount");
        count = count ? parseInt(count) + 1 : 1;
        localStorage.setItem("visitCount", count);
        const counterEl = document.getElementById("visitCounter");
        if (counterEl) counterEl.textContent = "You have visited this site " + count + " times.";
    } catch (e) {
        console.error("Visit counter error", e);
    }
}

// Product price calculator
function calculateTotal() {
    try {
        const price = parseFloat(document.getElementById("price").value);
        const qty = parseInt(document.getElementById("quantity").value);
        if (isNaN(price) || isNaN(qty) || qty < 0) {
            alert("Please enter valid price and quantity.");
            return;
        }
        const total = price * qty;
        document.getElementById("total").textContent = "Total: $" + total.toFixed(2);
    } catch (e) {
        alert("Calculation error: " + e.message);
    }
}

// Contact form validation
function validateContactForm(event) {
    try {
        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();
        if (!name || !email || !message) {
            alert("All fields are required.");
            event.preventDefault();
            return false;
        }
        if (!email.includes("@")) {
            alert("Please enter a valid email.");
            event.preventDefault();
            return false;
        }
        // Save draft
        localStorage.setItem("contactDraft", JSON.stringify({name, email, message}));
        return true;
    } catch (e) {
        alert("Form validation error: " + e.message);
        event.preventDefault();
        return false;
    }
}

function loadContactDraft() {
    try {
        const draft = localStorage.getItem("contactDraft");
        if (draft) {
            const data = JSON.parse(draft);
            document.getElementById("name").value = data.name;
            document.getElementById("email").value = data.email;
            document.getElementById("message").value = data.message;
        }
    } catch (e) {
        console.error("Draft load error", e);
    }
}

// About page control flow demo
function showDayMessage() {
    const day = new Date().getDay();
    let message;
    switch(day) {
        case 0: message = "Relax, it's Sunday!"; break;
        case 1: message = "Back to work, it's Monday."; break;
        case 2: message = "Keep going, it's Tuesday."; break;
        case 3: message = "Halfway there, it's Wednesday."; break;
        case 4: message = "Almost Friday!"; break;
        case 5: message = "Happy Friday!"; break;
        case 6: message = "Enjoy your Saturday!"; break;
        default: message = "Unknown day";
    }
    document.getElementById("dayMessage").textContent = message;
}
// Simple cart with localStorage persistence and error handling
const CART_KEY = 'cartItems_v1';
const TAX_RATE = 0.08;

function initPage(){
  document.getElementById('year').textContent = new Date().getFullYear();
  renderCart(loadCart());
}

function calculateTotal(){
  try{
    const price = parseFloat(document.getElementById('price').value);
    const qty = parseInt(document.getElementById('quantity').value, 10);
    if (!Number.isFinite(price) || !Number.isFinite(qty) || price < 0 || qty <= 0) {
      throw new Error('Please enter a valid positive price and quantity.');
    }
    const total = price * qty;
    document.getElementById('quickTotal').textContent = 'Quick Total: ' + total.toLocaleString(undefined,{style:'currency',currency:'USD'});
  }catch(err){
    alert(err.message);
    console.error(err);
  }
}

function addToCartFromForm(){
  try{
    const name = document.getElementById('prodName').value.trim();
    const price = parseFloat(document.getElementById('price').value);
    const qty = parseInt(document.getElementById('quantity').value, 10);
    if (!name) throw new Error('Please enter a product name.');
    if (!Number.isFinite(price) || price < 0) throw new Error('Enter a valid positive price.');
    if (!Number.isFinite(qty) || qty <= 0) throw new Error('Enter a quantity of at least 1.');

    const cart = loadCart();
    const idx = cart.findIndex(it => it.name.toLowerCase() === name.toLowerCase() && it.price === price);
    if (idx >= 0) cart[idx].qty += qty;
    else cart.push({name, price, qty});

    saveCart(cart);
    renderCart(cart);
    document.getElementById('quickTotal').textContent = '';
  }catch(err){
    alert('Could not add to cart: ' + err.message);
    console.error(err);
  }
}

function loadCart(){
  try{
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.warn('Cart load failed', e);
    return [];
  }
}

function saveCart(cart){
  try{
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }catch(e){
    console.warn('Cart save failed', e);
  }
}

function renderCart(cart){
  const tbody = document.getElementById('cartBody');
  tbody.innerHTML = '';
  if (!cart.length){
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 5;
    td.className = 'muted';
    td.textContent = 'Cart is empty.';
    tr.appendChild(td);
    tbody.appendChild(tr);
    updateTotals(cart);
    return;
  }

  cart.forEach((item, i) => {
    const tr = document.createElement('tr');

    const tdName = document.createElement('td');
    tdName.textContent = item.name;
    tr.appendChild(tdName);

    const tdPrice = document.createElement('td');
    tdPrice.textContent = item.price.toLocaleString(undefined,{style:'currency',currency:'USD'});
    tr.appendChild(tdPrice);

    const tdQty = document.createElement('td');
    const minus = document.createElement('button'); minus.textContent = '−'; minus.className='outline'; minus.onclick=()=>changeQty(i,-1);
    const span = document.createElement('span'); span.style.margin='0 .5rem'; span.textContent = item.qty;
    const plus = document.createElement('button'); plus.textContent = '+'; plus.className='outline'; plus.onclick=()=>changeQty(i,1);
    tdQty.append(minus, span, plus);
    tr.appendChild(tdQty);

    const tdTotal = document.createElement('td');
    tdTotal.textContent = (item.price*item.qty).toLocaleString(undefined,{style:'currency',currency:'USD'});
    tr.appendChild(tdTotal);

    const tdAct = document.createElement('td');
    const rm = document.createElement('button'); rm.textContent='Remove'; rm.className='danger outline'; rm.onclick=()=>removeItem(i);
    tdAct.appendChild(rm);
    tr.appendChild(tdAct);

    tbody.appendChild(tr);
  });

  updateTotals(cart);
}

function changeQty(index, delta){
  try{
    const cart = loadCart();
    if (!cart[index]) return;
    cart[index].qty += delta;
    if (cart[index].qty <= 0) cart.splice(index,1);
    saveCart(cart);
    renderCart(cart);
  }catch(e){
    alert('Could not update quantity.');
    console.error(e);
  }
}

function removeItem(index){
  try{
    const cart = loadCart();
    cart.splice(index,1);
    saveCart(cart);
    renderCart(cart);
  }catch(e){
    alert('Could not remove item.');
    console.error(e);
  }
}

function clearCart(){
  if (!confirm('Clear all items from cart?')) return;
  try{
    saveCart([]);
    renderCart([]);
  }catch(e){
    alert('Could not clear cart.');
    console.error(e);
  }
}

function updateTotals(cart){
  const subtotal = cart.reduce((s,it)=> s + it.price*it.qty, 0);
  const tax = subtotal * TAX_RATE;
  const grand = subtotal + tax;
  document.getElementById('subtotal').textContent = subtotal.toLocaleString(undefined,{style:'currency',currency:'USD'});
  document.getElementById('tax').textContent = tax.toLocaleString(undefined,{style:'currency',currency:'USD'});
  document.getElementById('grandTotal').textContent = grand.toLocaleString(undefined,{style:'currency',currency:'USD'});
}

// Global error handlers
window.addEventListener('error', ev => console.error('Global error:', ev.message));
window.addEventListener('unhandledrejection', ev => console.error('Unhandled rejection:', ev.reason));
function calculateTotal() {
  try {
    const price = parseFloat(document.getElementById('price').value);
    const qty = parseInt(document.getElementById('quantity').value);
    if (isNaN(price) || isNaN(qty)) throw new Error("Invalid input");
    const total = price * qty;
    document.getElementById('total').innerText = "Total: $" + total.toFixed(2);
  } catch (err) {
    alert("Error: " + err.message);
    console.error(err);
  }
}