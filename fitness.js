// fitness.js - Complete JavaScript for Joshua Ivey Fitness Website

const services = {
  training: { name: 'Personal Training', desc: '1-on-1 Training Session', price: 75 },
  nutrition: { name: 'Nutrition & Dieting', desc: 'Nutrition Consultation', price: 125 },
  complete: { name: 'Complete Package', desc: 'Training + Nutrition Bundle', price: 250 }
};

document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  checkLoginStatus();
  updateCartDisplay();
  updateCheckoutDisplay();
  loadInvoice();

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const checkoutForm = document.getElementById('checkout-form');
  const logoutBtn = document.getElementById('logout-btn');

  if (loginForm) loginForm.addEventListener('submit', handleLogin);
  if (registerForm) registerForm.addEventListener('submit', handleRegister);
  if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckout);
  if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#invoice-page') {
      loadInvoice();
    }
    if (window.location.hash === '#checkout-page') {
      prepareCheckout();
    }
  });
});

function getCart() {
  return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function getUsers() {
  return JSON.parse(localStorage.getItem('users')) || [];
}

function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('currentUser'));
}

function setCurrentUser(user) {
  localStorage.setItem('currentUser', JSON.stringify(user));
}

function clearCurrentUser() {
  localStorage.removeItem('currentUser');
}

function getInvoiceData() {
  return JSON.parse(localStorage.getItem('lastInvoice'));
}

function saveInvoiceData(invoice) {
  localStorage.setItem('lastInvoice', JSON.stringify(invoice));
}

function addToCart(serviceId) {
  const qtyEl = document.getElementById(`qty-${serviceId}`);
  const qty = parseInt(qtyEl ? qtyEl.value : 1);
  const cart = getCart();
  const existing = cart.find(i => i.id === serviceId);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: serviceId,
      name: services[serviceId].name,
      desc: services[serviceId].desc,
      price: services[serviceId].price,
      qty: qty
    });
  }

  saveCart(cart);
  updateCartDisplay();
  updateCheckoutDisplay();

  const msg = document.getElementById('add-cart-message');
  if (msg) {
    msg.innerHTML = `<strong>Added!</strong> ${qty}× ${services[serviceId].name} added to cart.`;
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 3000);
  }
}

function removeFromCart(serviceId) {
  const cart = getCart().filter(i => i.id !== serviceId);
  saveCart(cart);
  updateCartDisplay();
  updateCheckoutDisplay();
}

function updateCartQty(serviceId, qty) {
  qty = parseInt(qty);
  const cart = getCart();
  const item = cart.find(i => i.id === serviceId);
  if (!item) return;

  if (qty <= 0) {
    removeFromCart(serviceId);
    return;
  }
  item.qty = qty;
  saveCart(cart);
  updateCartDisplay();
  updateCheckoutDisplay();
}

function clearCart() {
  localStorage.removeItem('cart');
  updateCartDisplay();
  updateCheckoutDisplay();
  updateCartCount();
}

function loadCart() {
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((s, i) => s + i.qty, 0);
  const countEl = document.getElementById('cart-count');
  if (countEl) countEl.textContent = count;
}

function updateCartDisplay() {
  const cart = getCart();
  const tbody = document.getElementById('cart-items');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (cart.length === 0) {
    tbody.innerHTML = `
      <tr id="empty-cart-row">
        <td colspan="6" class="empty-state">
          <h3>Your cart is empty</h3>
          <p>Browse our services and add items to your cart.</p>
        </td>
      </tr>`;
    document.getElementById('cart-subtotal').textContent = '$0.00';
    document.getElementById('cart-tax').textContent = '$0.00';
    document.getElementById('cart-total').innerHTML = '<strong>$0.00</strong>';
    return;
  }

  let subtotal = 0;
  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.desc}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td><input type="number" class="qty-input" min="1" max="10" value="${item.qty}" onchange="updateCartQty('${item.id}', this.value)"></td>
      <td>$${itemTotal.toFixed(2)}</td>
      <td><button class="btn btn-danger btn-small" onclick="removeFromCart('${item.id}')">Remove</button></td>
    `;
    tbody.appendChild(row);
  });

  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  document.getElementById('cart-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('cart-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('cart-total').innerHTML = `<strong>$${total.toFixed(2)}</strong>`;
}

function prepareCheckout() {
  updateCheckoutDisplay();
  prefillCheckoutForm();
}

function updateCheckoutDisplay() {
  const cart = getCart();
  const tbody = document.getElementById('checkout-items');
  const alertBox = document.getElementById('checkout-alert');
  if (!tbody) return;

  tbody.innerHTML = '';

  if (cart.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="empty-state"><p>No items in cart</p></td></tr>`;
    if (alertBox) {
      alertBox.className = 'alert alert-warning';
      alertBox.innerHTML = '<strong>Cart Empty:</strong> Please add services before checking out.';
    }
    document.getElementById('checkout-subtotal').textContent = '$0.00';
    document.getElementById('checkout-tax').textContent = '$0.00';
    document.getElementById('checkout-total').innerHTML = '<strong>$0.00</strong>';
    document.getElementById('ship-amount').value = '$0.00';
    return;
  }

  if (alertBox) {
    alertBox.className = 'alert alert-info';
    alertBox.innerHTML = '<strong>Review Your Order:</strong> Verify items and enter shipping details below.';
  }

  let subtotal = 0;
  cart.forEach(item => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.desc}</td>
      <td>${item.qty}</td>
      <td>$${itemTotal.toFixed(2)}</td>
    `;
    tbody.appendChild(row);
  });

  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  document.getElementById('checkout-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('checkout-tax').textContent = `$${tax.toFixed(2)}`;
  document.getElementById('checkout-total').innerHTML = `<strong>$${total.toFixed(2)}</strong>`;
  document.getElementById('ship-amount').value = `$${total.toFixed(2)}`;
}

function prefillCheckoutForm() {
  const user = getCurrentUser();
  if (!user) return;
  
  const shipName = document.getElementById('ship-name');
  const shipEmail = document.getElementById('ship-email');
  const shipPhone = document.getElementById('ship-phone');
  const shipAddress = document.getElementById('ship-address');
  
  if (shipName) shipName.value = `${user.firstname} ${user.lastname}`;
  if (shipEmail) shipEmail.value = user.email || '';
  if (shipPhone) shipPhone.value = user.phone || '';
  if (shipAddress) shipAddress.value = user.address || '';
}

function handleCheckout(e) {
  e.preventDefault();
  const cart = getCart();
  
  if (cart.length === 0) {
    alert('Your cart is empty. Please add items before checking out.');
    return;
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.15;
  const total = subtotal + tax;

  const invoice = {
    number: `INV-${Date.now()}`,
    date: new Date().toLocaleDateString(),
    dueDate: new Date(Date.now() + 15 * 86400000).toLocaleDateString(),
    customer: document.getElementById('ship-name').value,
    address: `${document.getElementById('ship-address').value}, ${document.getElementById('ship-city').value}, ${document.getElementById('ship-parish').value}`,
    email: document.getElementById('ship-email').value,
    phone: document.getElementById('ship-phone').value,
    items: cart,
    subtotal: subtotal,
    tax: tax,
    total: total,
    paymentMethod: document.getElementById('payment-method').value,
    cardLast4: document.getElementById('card-number').value.slice(-4) || '****',
    transactionId: `TXN-${Date.now()}`,
    paymentDate: new Date().toLocaleDateString()
  };

  saveInvoiceData(invoice);
  clearCart();
  
  document.getElementById('checkout-form').reset();

  window.location.hash = '#invoice-page';

  setTimeout(() => loadInvoice(), 100);
}
function loadInvoice() {
  const invoice = getInvoiceData();
  const alertBox = document.getElementById('invoice-alert');
  
  if (!invoice) {
    if (alertBox) {
      alertBox.className = 'alert alert-info';
      alertBox.innerHTML = '<strong>No Order Found:</strong> Complete a purchase to view your invoice here.';
    }
    return;
  }

  if (alertBox) {
    alertBox.className = 'alert alert-success';
    alertBox.innerHTML = '<strong>Thank you for your order!</strong> Your payment has been received. Please save this invoice for your records.';
  }

  const invoiceNumber = document.getElementById('invoice-number');
  const invoiceDate = document.getElementById('invoice-date');
  const invoiceDue = document.getElementById('invoice-due');
  const invoiceStatus = document.getElementById('invoice-status');
  
  if (invoiceNumber) invoiceNumber.textContent = invoice.number;
  if (invoiceDate) invoiceDate.textContent = invoice.date;
  if (invoiceDue) invoiceDue.textContent = invoice.dueDate;
  if (invoiceStatus) invoiceStatus.innerHTML = '<span style="color: #28a745;">✓ PAID</span>';

  const invoiceCustomer = document.getElementById('invoice-customer');
  const invoiceAddress = document.getElementById('invoice-address');
  const invoiceEmail = document.getElementById('invoice-email');
  const invoicePhone = document.getElementById('invoice-phone');
  
  if (invoiceCustomer) invoiceCustomer.textContent = invoice.customer;
  if (invoiceAddress) invoiceAddress.textContent = invoice.address;
  if (invoiceEmail) invoiceEmail.textContent = invoice.email;
  if (invoicePhone) invoicePhone.textContent = invoice.phone;

  const tbody = document.getElementById('invoice-items');
  if (tbody) {
    tbody.innerHTML = '';
    invoice.items.forEach((item, i) => {
      const itemTotal = item.price * item.qty;
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${item.name} - ${item.desc}</td>
        <td>${item.qty}</td>
        <td>$${item.price.toFixed(2)}</td>
        <td>$${itemTotal.toFixed(2)}</td>
      `;
      tbody.appendChild(row);
    });
  }

  const invoiceSubtotal = document.getElementById('invoice-subtotal');
  const invoiceTax = document.getElementById('invoice-tax');
  const invoiceGrandTotal = document.getElementById('invoice-grand-total');
  const invoicePaid = document.getElementById('invoice-paid');
  const invoiceBalance = document.getElementById('invoice-balance');
  
  if (invoiceSubtotal) invoiceSubtotal.textContent = `$${invoice.subtotal.toFixed(2)}`;
  if (invoiceTax) invoiceTax.textContent = `$${invoice.tax.toFixed(2)}`;
  if (invoiceGrandTotal) invoiceGrandTotal.innerHTML = `<strong>$${invoice.total.toFixed(2)}</strong>`;
  if (invoicePaid) invoicePaid.innerHTML = `<strong>$${invoice.total.toFixed(2)}</strong>`;
  if (invoiceBalance) invoiceBalance.innerHTML = '<strong>$0.00</strong>';

  const invoicePaymentMethod = document.getElementById('invoice-payment-method');
  const invoiceTransaction = document.getElementById('invoice-transaction');
  const invoicePaymentDate = document.getElementById('invoice-payment-date');
  
  if (invoicePaymentMethod) invoicePaymentMethod.textContent = `${invoice.paymentMethod} (ending in ****${invoice.cardLast4})`;
  if (invoiceTransaction) invoiceTransaction.textContent = invoice.transactionId;
  if (invoicePaymentDate) invoicePaymentDate.textContent = invoice.paymentDate;
}

function printInvoice() {
  window.print();
}

function handleRegister(e) {
  e.preventDefault();
  
  const errDiv = document.getElementById('register-error');
  const okDiv = document.getElementById('register-success');

  const firstname = document.getElementById('reg-firstname').value.trim();
  const lastname = document.getElementById('reg-lastname').value.trim();
  const dob = document.getElementById('reg-dob').value;
  const gender = document.querySelector('input[name="gender"]:checked')?.value || '';
  const phone = document.getElementById('reg-phone').value.trim();
  const address = document.getElementById('reg-address').value.trim();
  const parish = document.getElementById('reg-parish').value;
  const email = document.getElementById('reg-email').value.trim();
  const username = document.getElementById('reg-username').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirmPassword = document.getElementById('reg-confirm-password').value;

  if (password !== confirmPassword) {
    errDiv.textContent = 'Passwords do not match!';
    errDiv.classList.remove('hidden');
    okDiv.classList.add('hidden');
    return;
  }

  if (password.length < 8) {
    errDiv.textContent = 'Password must be at least 8 characters long!';
    errDiv.classList.remove('hidden');
    okDiv.classList.add('hidden');
    return;
  }

  const users = getUsers();
  
  if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    errDiv.textContent = 'Username already exists! Please choose another.';
    errDiv.classList.remove('hidden');
    okDiv.classList.add('hidden');
    return;
  }

  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    errDiv.textContent = 'Email already registered! Please login or use another email.';
    errDiv.classList.remove('hidden');
    okDiv.classList.add('hidden');
    return;
  }

  const newUser = {
    id: Date.now(),
    firstname,
    lastname,
    dob,
    gender,
    phone,
    address,
    parish,
    email,
    username,
    password,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  errDiv.classList.add('hidden');
  okDiv.textContent = 'Registration successful! Redirecting to login...';
  okDiv.classList.remove('hidden');

  document.getElementById('register-form').reset();

  setTimeout(() => {
    window.location.hash = '#login-page';
    okDiv.classList.add('hidden');
  }, 2000);
}

function handleLogin(e) {
  e.preventDefault();
  
  const errDiv = document.getElementById('login-error');
  const okDiv = document.getElementById('login-success');

  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;

  const users = getUsers();
  
  const user = users.find(u =>
    (u.username.toLowerCase() === username.toLowerCase() ||
     u.email.toLowerCase() === username.toLowerCase()) &&
    u.password === password
  );

  if (!user) {
    errDiv.textContent = 'Invalid username/email or password!';
    errDiv.classList.remove('hidden');
    okDiv.classList.add('hidden');
    return;
  }

  setCurrentUser(user);
  
  errDiv.classList.add('hidden');
  okDiv.textContent = `Login successful! Welcome back, ${user.firstname}!`;
  okDiv.classList.remove('hidden');

  checkLoginStatus();

  document.getElementById('login-form').reset();
  
  setTimeout(() => {
    window.location.hash = '#home';
    okDiv.classList.add('hidden');
  }, 1500);
}

function handleLogout(e) {
  e.preventDefault();
  clearCurrentUser();
  checkLoginStatus();
  window.location.hash = '#home';
}

function checkLoginStatus() {
  const user = getCurrentUser();
  
  const loginNav = document.getElementById('login-nav');
  const registerNav = document.getElementById('register-nav');
  const logoutNav = document.getElementById('logout-nav');
  const userGreeting = document.getElementById('user-greeting');
  const welcomeMsg = document.getElementById('welcome-message');
  const welcomeName = document.getElementById('welcome-name');
  const homeRegisterBtn = document.getElementById('home-register-btn');

  if (user) {
    if (loginNav) loginNav.classList.add('hidden');
    if (registerNav) registerNav.classList.add('hidden');
    if (logoutNav) logoutNav.classList.remove('hidden');
    if (userGreeting) {
      userGreeting.classList.remove('hidden');
      userGreeting.textContent = `Welcome, ${user.firstname}!`;
    }
    if (welcomeMsg) welcomeMsg.classList.remove('hidden');
    if (welcomeName) welcomeName.textContent = user.firstname;
    if (homeRegisterBtn) {
      homeRegisterBtn.textContent = 'View Services';
      homeRegisterBtn.href = '#services-page';
    }
  } else {
    if (loginNav) loginNav.classList.remove('hidden');
    if (registerNav) registerNav.classList.remove('hidden');
    if (logoutNav) logoutNav.classList.add('hidden');
    if (userGreeting) userGreeting.classList.add('hidden');
    if (welcomeMsg) welcomeMsg.classList.add('hidden');
    if (homeRegisterBtn) {
      homeRegisterBtn.textContent = 'Get Started';
      homeRegisterBtn.href = '#register-page';
    }
  }
}