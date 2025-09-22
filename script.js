// Enhanced AgriConnect with full farmer features
let role = null;
let currentUser = null;
let listings = [];
let orders = [];
let analytics = {
  totalSales: 0,
  totalOrders: 0,
  topProducts: [],
  monthlyRevenue: []
};

function $(id){return document.getElementById(id)}

function chooseRole(r){
  role = r;
  $('landing').classList.add('hidden');
  $('login').classList.remove('hidden');
  $('roleBadge').innerText = r === 'farmer' ? 'Farmer mode' : 'Buyer mode';
  $('loginTitle').innerText = r === 'farmer' ? 'Farmer Login' : 'Buyer Login';
}

function sendOtp(){
  const phone = $('phoneInput').value.trim();
  if(!phone){showToast('Enter phone number');return;}
  $('otpRow').classList.remove('hidden');
  $('sendOtpBtn').classList.add('hidden');
  $('verifyOtpBtn').classList.remove('hidden');
  showToast('OTP sent (simulated). Use any 4-digit code to login.');
}

function verifyOtp(){
  const otp = $('otpInput').value.trim();
  if(!otp || otp.length<1){showToast('Enter OTP');return;}
  currentUser = $('phoneInput').value.trim() || 'demo';
  $('login').classList.add('hidden');
  if(role === 'farmer') openFarmer();
  else openBuyer();
}

function openFarmer(){
  $('farmerDash').classList.remove('hidden');
  $('buyerDash').classList.add('hidden');
  $('roleBadge').innerText = 'Farmer';
  renderMyListings();
  updateAnalytics();
  // Set weather sample
  $('weatherCard').innerText = 'High humidity expected tomorrow — risk of fungal growth. Take preventive measures.';
}

function openBuyer(){
  $('buyerDash').classList.remove('hidden');
  $('farmerDash').classList.add('hidden');
  $('roleBadge').innerText = 'Buyer';
  renderMarketplace();
}

function logout(){
  role = null; currentUser = null;
  $('roleBadge').innerText = '';
  $('landing').classList.remove('hidden');
  $('farmerDash').classList.add('hidden');
  $('buyerDash').classList.add('hidden');
  $('login').classList.add('hidden');
  // Reset login
  $('phoneInput').value=''; $('otpInput').value=''; $('otpRow').classList.add('hidden');
  $('sendOtpBtn').classList.remove('hidden'); $('verifyOtpBtn').classList.add('hidden');
}

// Enhanced Easy Listing with Fair Pricing
function openListProduce(){ 
  $('listPanel').classList.remove('hidden');
  // Show market price suggestions
  updateMarketPrices();
}

function closeListProduce(){ 
  $('listPanel').classList.add('hidden'); 
  $('listMsg').innerText='';
  // Reset form
  $('cropName').value = '';
  $('cropQty').value = '';
  $('cropPrice').value = '';
  $('cropLocation').value = '';
  $('deliveryOptions').value = 'pickup';
}

function updateMarketPrices(){
  const marketPrices = {
    'Tomatoes': { min: 20, max: 35, avg: 28 },
    'Onions': { min: 15, max: 25, avg: 20 },
    'Potatoes': { min: 12, max: 20, avg: 16 },
    'Carrots': { min: 25, max: 40, avg: 32 },
    'Cabbage': { min: 8, max: 15, avg: 12 },
    'Spinach': { min: 30, max: 50, avg: 40 }
  };
  
  const priceGuide = $('priceGuide');
  priceGuide.innerHTML = '<h4>💰 Market Price Guide (₹/kg)</h4>';
  
  Object.entries(marketPrices).forEach(([crop, prices]) => {
    const div = document.createElement('div');
    div.className = 'price-item';
    div.innerHTML = `
      <span class="crop-name">${crop}</span>
      <span class="price-range">₹${prices.min}-${prices.max} (Avg: ₹${prices.avg})</span>
      <button class="price-suggest" onclick="suggestPrice('${crop}', ${prices.avg})">Use Avg</button>
    `;
    priceGuide.appendChild(div);
  });
}

function suggestPrice(crop, price){
  $('cropName').value = crop;
  $('cropPrice').value = price;
  showToast(`Suggested fair price: ₹${price}/kg for ${crop}`);
}

function listProduce(){
  const crop = $('cropName').value.trim();
  const qty = Number($('cropQty').value);
  const price = Number($('cropPrice').value);
  const loc = $('cropLocation').value.trim() || 'Unknown';
  const delivery = $('deliveryOptions').value;
  
  if(!crop || qty<=0 || price<=0){ 
    $('listMsg').innerText = 'Please enter valid details.'; 
    return;
  }
  
  const id = Date.now();
  const listing = {
    id, 
    farmer: currentUser || 'You', 
    phone: currentUser || 'demo', 
    crop, 
    qty, 
    price, 
    location: loc, 
    delivery: delivery,
    desc: 'Listed from AgriConnect app',
    dateAdded: new Date().toLocaleDateString(),
    status: 'active'
  };
  
  listings.push(listing);
  $('listMsg').innerText = '✅ Your produce is now listed with fair pricing!';
  renderMyListings();
  updateAnalytics();
  
  // Auto-close after success
  setTimeout(() => {
    closeListProduce();
  }, 2000);
}

function renderMyListings(){
  const container = $('myListings'); 
  container.innerHTML = '';
  const mine = listings.filter(l => l.phone === currentUser || l.farmer === 'You');
  
  if(mine.length === 0) {
    container.innerHTML = '<div class="muted small">You have no active listings. Start by listing your first produce!</div>';
    return;
  }
  
  mine.forEach(l => {
    const div = document.createElement('div'); 
    div.className = 'listing-card enhanced';
    div.innerHTML = `
      <div class="listing-info">
        <strong>${l.crop}</strong> — ${l.qty} kg
        <br/>
        <span class="muted">${l.location} · ₹${l.price}/kg</span>
        <br/>
        <span class="delivery-badge ${l.delivery}">${l.delivery === 'delivery' ? '🚚 Home Delivery' : '📍 Pickup Only'}</span>
        <span class="date-added">Listed: ${l.dateAdded}</span>
      </div>
      <div class="listing-actions">
        <button class="primary small" onclick="viewOrders(${l.id})">📊 Orders</button>
        <button class="secondary small" onclick="editListing(${l.id})">✏️ Edit</button>
        <button class="tertiary small" onclick="deleteListing(${l.id})">🗑️ Delete</button>
      </div>
    `;
    container.appendChild(div);
  });
}

function viewOrders(listingId){
  const listing = listings.find(l => l.id === listingId);
  const relatedOrders = orders.filter(o => o.listingId === listingId);
  
  showToast(`${listing.crop}: ${relatedOrders.length} orders received`);
}

function editListing(id){ 
  const listing = listings.find(l => l.id === id);
  if(!listing) return;
  
  // Pre-fill form with existing data
  $('cropName').value = listing.crop;
  $('cropQty').value = listing.qty;
  $('cropPrice').value = listing.price;
  $('cropLocation').value = listing.location;
  $('deliveryOptions').value = listing.delivery;
  
  // Remove old listing
  listings = listings.filter(l => l.id !== id);
  
  openListProduce();
  showToast('Edit your listing details and submit');
}

function deleteListing(id){ 
  listings = listings.filter(x => x.id !== id); 
  renderMyListings(); 
  updateAnalytics();
  showToast('Listing removed successfully'); 
}

// Analytics Implementation
function updateAnalytics(){
  const myListings = listings.filter(l => l.phone === currentUser || l.farmer === 'You');
  const myOrders = orders.filter(o => myListings.some(l => l.id === o.listingId));
  
  analytics.totalSales = myOrders.reduce((sum, order) => sum + (order.amount || 0), 0);
  analytics.totalOrders = myOrders.length;
  
  // Calculate top products
  const productSales = {};
  myOrders.forEach(order => {
    const listing = myListings.find(l => l.id === order.listingId);
    if(listing){
      productSales[listing.crop] = (productSales[listing.crop] || 0) + (order.amount || 0);
    }
  });
  
  analytics.topProducts = Object.entries(productSales)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 3);
  
  renderAnalytics();
}

function renderAnalytics(){
  const container = $('analyticsPanel');
  if(!container) return;
  
  container.innerHTML = `
    <div class="analytics-grid">
      <div class="stat-card">
        <div class="stat-number">₹${analytics.totalSales}</div>
        <div class="stat-label">Total Revenue</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${analytics.totalOrders}</div>
        <div class="stat-label">Total Orders</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${listings.filter(l => l.phone === currentUser).length}</div>
        <div class="stat-label">Active Listings</div>
      </div>
    </div>
    
    <div class="top-products">
      <h4>🏆 Top Selling Products</h4>
      ${analytics.topProducts.length > 0 ? 
        analytics.topProducts.map(([product, revenue]) => 
          `<div class="product-stat">${product}: ₹${revenue}</div>`
        ).join('') : 
        '<div class="muted">No sales data yet</div>'
      }
    </div>
  `;
}

// Enhanced Marketplace for Buyers
let currentFilter = '';

function renderMarketplace(){
  const container = $('marketplace'); 
  container.innerHTML = '';
  const q = $('searchInput') ? $('searchInput').value.toLowerCase() : '';
  const results = listings.filter(l => {
    if(currentFilter && l.crop.toLowerCase().indexOf(currentFilter.toLowerCase()) === -1) return false;
    if(q && !(`${l.crop} ${l.location} ${l.farmer}`).toLowerCase().includes(q)) return false;
    return l.status === 'active';
  });
  
  if(results.length === 0){ 
    container.innerHTML = '<div class="muted small">No listings found. Try different search terms.</div>'; 
    return; 
  }
  
  results.forEach(l => {
    const div = document.createElement('div'); 
    div.className = 'listing-card marketplace';
    div.innerHTML = `
      <div class="listing-info">
        <strong>${l.crop}</strong> — ${l.qty} kg available
        <br/>
        <span class="muted">${l.farmer} · ${l.location} · ₹${l.price}/kg</span>
        <br/>
        <span class="delivery-badge ${l.delivery}">${l.delivery === 'delivery' ? '🚚 Delivery Available' : '📍 Pickup Only'}</span>
      </div>
      <div class="listing-actions">
        <button class="primary" onclick="placeOrder(${l.id})">🛒 Order</button>
        <button class="secondary" onclick="contactFarmer('${l.phone}','${l.farmer}','${l.crop}',${l.price})">💬 Contact</button>
      </div>
    `;
    container.appendChild(div);
  });
}

function placeOrder(listingId){
  const listing = listings.find(l => l.id === listingId);
  if(!listing) return;
  
  const qty = prompt(`How many kg of ${listing.crop} would you like to order? (Available: ${listing.qty} kg)`);
  if(!qty || qty <= 0 || qty > listing.qty) {
    showToast('Invalid quantity');
    return;
  }
  
  const order = {
    id: Date.now(),
    listingId: listingId,
    buyerPhone: currentUser,
    quantity: Number(qty),
    amount: Number(qty) * listing.price,
    status: 'pending',
    orderDate: new Date().toLocaleDateString()
  };
  
  orders.push(order);
  
  // Update listing quantity
  listing.qty -= Number(qty);
  if(listing.qty <= 0) {
    listing.status = 'sold_out';
  }
  
  showToast(`Order placed! ₹${order.amount} for ${qty}kg ${listing.crop}`);
  renderMarketplace();
}

function contactFarmer(phone, name, crop, price){
  const wa = `https://wa.me/${phone}?text=${encodeURIComponent('Hello '+name+'! I am interested in your '+crop+' at ₹'+price+'/kg. Can we discuss delivery options?')}`;
  window.open(wa, '_blank');
}

function filterCategory(cat){ 
  currentFilter = cat; 
  renderMarketplace(); 
}

// Diagnosis features
function openDiagnose(){ $('diagnosePanel').classList.remove('hidden'); }
function closeDiagnose(){ $('diagnosePanel').classList.add('hidden'); $('diagnosisResult').classList.add('hidden'); }

function simulateDiagnosis(kind){
  const res = $('diagnosisResult');
  res.classList.remove('hidden');
  if(kind === 'tomato_leaf'){
    res.innerHTML = `<div class="result"><strong style="color:#c62828">⚠ Leaf curl virus detected</strong><p>Action: Remove infected plants. Spray neem oil and control aphids. <button onclick="playVoice('leaf curl detected. remove infected plants and spray neem oil.')">🔊 Play Telugu (simulated)</button></p></div>`;
  } else if(kind === 'chilli_leaf'){
    res.innerHTML = `<div class="result"><strong style="color:#c62828">⚠ Mosaic pattern (possible virus)</strong><p>Action: Isolate affected plants and monitor. Improve sanitation. <button onclick="playVoice('mosaic virus suspected. isolate and monitor.')">🔊 Play Telugu (simulated)</button></p></div>`;
  } else {
    res.innerHTML = `<div class="result"><strong style="color:#2e7d32">✅ Healthy leaf</strong><p>No immediate action needed. Keep monitoring.</p></div>`;
  }
}

function fileSelected(e){
  const f = e.target.files[0];
  if(!f) return;
  const name = f.name.toLowerCase();
  if(name.includes('tomato')) simulateDiagnosis('tomato_leaf');
  else if(name.includes('chilli') || name.includes('chili')) simulateDiagnosis('chilli_leaf');
  else simulateDiagnosis('healthy_leaf');
}

function playVoice(text){
  if('speechSynthesis' in window){
    const utter = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utter);
  } else {
    showToast('Voice not supported in this browser.');
  }
}

function showToast(txt, t=3000){ 
  const s = $('toast'); 
  s.innerText = txt; 
  s.classList.remove('hidden'); 
  setTimeout(() => s.classList.add('hidden'), t); 
}

// Initialize with sample data for demo
function addSampleData(){
  listings.push(
    {id: 1, farmer: 'Ravi Kumar', phone: '9876543210', crop: 'Tomatoes', qty: 50, price: 28, location: 'Guntur', delivery: 'delivery', desc: 'Fresh organic tomatoes', dateAdded: '15/12/2024', status: 'active'},
    {id: 2, farmer: 'Lakshmi Devi', phone: '9876543211', crop: 'Onions', qty: 100, price: 20, location: 'Kurnool', delivery: 'pickup', desc: 'Premium quality onions', dateAdded: '14/12/2024', status: 'active'},
    {id: 3, farmer: 'Suresh Reddy', phone: '9876543212', crop: 'Carrots', qty: 30, price: 32, location: 'Anantapur', delivery: 'delivery', desc: 'Sweet carrots', dateAdded: '13/12/2024', status: 'active'}
  );
  
  orders.push(
    {id: 1, listingId: 1, buyerPhone: '9999999999', quantity: 5, amount: 140, status: 'completed', orderDate: '15/12/2024'},
    {id: 2, listingId: 2, buyerPhone: '9999999998', quantity: 10, amount: 200, status: 'pending', orderDate: '14/12/2024'}
  );
}

// Initialize app
(function(){
  addSampleData(); // Comment this out for clean start
})();