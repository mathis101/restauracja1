// ==========================================================================
// 1. Inicjalizacja Mapy (Leaflet.js)
// ==========================================================================
const PIZZERIA_COORDS = [49.590245224556064, 20.72644586627114]; // Poprawne współrzędne lokalu
let map;
let routeLine = null;
let pizzeriaMarker;

function initMap() {
  // Inicjalizacja mapy w wyznaczonym kontenerze w sekcji Kontakt
  map = L.map('leaflet-map', {
    zoomControl: false,
    scrollWheelZoom: false // zapobiega uciążliwemu zoomowaniu podczas przewijania strony
  }).setView(PIZZERIA_COORDS, 15);

  L.control.zoom({
    position: 'bottomright'
  }).addTo(map);

  // Używamy stylowych, jasnych i nowoczesnych kafli CartoDB Voyager
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(map);

  // Niestandardowa ikona pinezki (czerwony płomień/cegła z pizzą w środku)
  const customIcon = L.divIcon({
    html: `
      <div class="map-pin-container">
        <div class="map-pin-pulse"></div>
        <div class="map-pin-dot">
          <span class="material-symbols-outlined">local_pizza</span>
        </div>
      </div>
    `,
    className: 'custom-leaflet-pin',
    iconSize: [42, 42],
    iconAnchor: [21, 42],
    popupAnchor: [0, -42]
  });

  pizzeriaMarker = L.marker(PIZZERIA_COORDS, { icon: customIcon }).addTo(map);
  
  pizzeriaMarker.bindPopup(`
    <div style="font-family: 'Montserrat', sans-serif; min-width: 140px;">
      <h4 style="margin: 0; color: #b23b2b; font-family: 'Playfair Display', serif; font-size: 15px;">Cegielnia Pizzeria</h4>
      <p style="margin: 4px 0 0 0; color: #6e675f; font-size: 11px;">Aleje Piłsudskiego 104, Nowy Sącz</p>
      <p style="margin: 2px 0 0 0; color: #2ecc71; font-size: 11px; font-weight: 600;">Otwarte od czwartku (11:00)</p>
    </div>
  `);
}

// ==========================================================================
// 2. Sticky Navbar przy przewijaniu
// ==========================================================================
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('main-navbar');
  if (window.scrollY > 50) {
    navbar.classList.add('scroll-active');
  } else {
    navbar.classList.remove('scroll-active');
  }
});

// ==========================================================================
// 3. Rozwijanie Godzin Otwarcia
// ==========================================================================
function toggleHours() {
  const dropdown = document.getElementById('hours-dropdown');
  const arrow = document.getElementById('hours-arrow');
  dropdown.classList.toggle('open');
  arrow.classList.toggle('rotated');
}

// ==========================================================================
// 4. Popularne Godziny (Popular Times Chart)
// ==========================================================================
const popularTimesData = {
  monday:    { data: [5, 10, 15, 25, 30, 25, 20, 35, 45, 55, 30, 10], hours: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'] },
  tuesday:   { data: [8, 12, 18, 28, 25, 20, 25, 40, 50, 60, 35, 12], hours: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'] },
  wednesday: { data: [10, 15, 20, 30, 28, 22, 30, 45, 55, 65, 40, 15], hours: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'] },
  thursday:  { data: [12, 18, 25, 35, 32, 28, 38, 55, 70, 75, 50, 20], hours: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'] },
  friday:    { data: [15, 22, 30, 45, 40, 35, 55, 75, 90, 100, 85, 45, 20, 5], hours: ['11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '00'] },
  saturday:  { data: [20, 35, 50, 60, 55, 50, 70, 85, 100, 95, 80, 55, 30, 10], hours: ['12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '00'] },
  sunday:    { data: [25, 40, 55, 65, 60, 55, 60, 70, 80, 75, 50, 20], hours: ['12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22'] }
};

function updatePopularTimesChart(day) {
  const chartContainer = document.getElementById('popular-times-chart');
  if (!chartContainer) return;
  chartContainer.innerHTML = '';
  
  const dayData = popularTimesData[day];
  if (!dayData) return;

  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const isToday = todayName === day || (todayName.startsWith('wed') && day === 'wednesday');
  const currentHour = new Date().getHours();

  dayData.data.forEach((val, idx) => {
    const hourLabel = dayData.hours[idx];
    const isCurrentHour = isToday && parseInt(hourLabel) === currentHour;

    const barContainer = document.createElement('div');
    barContainer.className = 'chart-bar-container';
    
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    if (isCurrentHour) {
      bar.classList.add('current-hour-bar');
    }
    
    const tooltip = document.createElement('div');
    tooltip.className = 'chart-tooltip';
    tooltip.innerText = `${hourLabel}:00 – Ruch: ${val}% ${isCurrentHour ? '(Teraz)' : ''}`;
    
    let label = null;
    if (idx % 3 === 0 || idx === dayData.data.length - 1) {
      label = document.createElement('span');
      label.className = 'chart-label';
      label.innerText = `${hourLabel}`;
    }

    barContainer.appendChild(tooltip);
    barContainer.appendChild(bar);
    if (label) barContainer.appendChild(label);
    
    chartContainer.appendChild(barContainer);

    setTimeout(() => {
      bar.style.height = `${val}%`;
    }, 50);
  });
}

// ==========================================================================
// 5. Scrollspy dla Kategorii Menu
// ==========================================================================
const categoryGroups = document.querySelectorAll('.menu-category-group');
const anchorLinks = document.querySelectorAll('.menu-anchor-link');

function updateActiveAnchor() {
  let activeId = '';
  
  categoryGroups.forEach(group => {
    const rect = group.getBoundingClientRect();
    // 80px sticky header + some buffer
    if (rect.top <= 180) {
      activeId = group.getAttribute('id');
    }
  });

  if (!activeId && categoryGroups.length > 0) {
    activeId = categoryGroups[0].getAttribute('id');
  }

  anchorLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === `#${activeId}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

window.addEventListener('scroll', updateActiveAnchor);
document.addEventListener('DOMContentLoaded', updateActiveAnchor);

// ==========================================================================
// 6. Powiadomienia & Kopiowanie adresów / Zapisywanie
// ==========================================================================
function showNotification(message, icon = 'check_circle') {
  const notification = document.getElementById('custom-notification');
  const msgSpan = document.getElementById('notification-message');
  const iconSpan = document.getElementById('notification-icon');

  msgSpan.innerText = message;
  iconSpan.innerText = icon;

  notification.classList.add('show');
  
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
}

function copyText(text, successMsg) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification(successMsg, 'content_copy');
  }).catch(err => {
    console.error('Błąd kopiowania: ', err);
  });
}

function likeReview(button) {
  button.classList.toggle('liked');
  
  const text = button.querySelector('span:last-child').innerText;
  const match = text.match(/\d+/);
  if (match) {
    let count = parseInt(match[0]);
    if (button.classList.contains('liked')) {
      count++;
      button.querySelector('span:last-child').innerText = `Pomocna (${count})`;
      showNotification('Dziękujemy za ocenę opinii!');
    } else {
      count--;
      button.querySelector('span:last-child').innerText = `Pomocna (${count})`;
    }
  }
}

let isSaved = false;
function toggleSave() {
  const saveIcon = document.getElementById('save-icon');
  const saveLabel = document.getElementById('save-label');
  
  isSaved = !isSaved;
  
  if (isSaved) {
    saveIcon.innerText = 'bookmark_added';
    saveIcon.style.variationSettings = "'FILL' 1";
    saveLabel.innerText = 'Zapisano';
    showNotification('Zapisano w folderze: Twoje miejsca', 'bookmark');
  } else {
    saveIcon.innerText = 'bookmark';
    saveIcon.style.variationSettings = "'FILL' 0";
    saveLabel.innerText = 'Zapisz';
    showNotification('Usunięto z zapisanych', 'bookmark_border');
  }
}

// ==========================================================================
// 7. Modale (Udostępnianie)
// ==========================================================================
function shareRestaurant() {
  const modal = document.getElementById('share-modal');
  modal.classList.add('open');
}

function closeShareModal() {
  const modal = document.getElementById('share-modal');
  modal.classList.remove('open');
}

function copyShareLink() {
  const input = document.getElementById('share-link-input');
  copyText(input.value, 'Link skopiowany do schowka!');
  closeShareModal();
}

// ==========================================================================
// 8. Wyznaczanie Trasy (Directions Simulation)
// ==========================================================================
function triggerDirections() {
  // Przewiń płynnie do sekcji Kontakt, gdzie znajduje się mapa
  const contactSection = document.getElementById('contact-section');
  if (contactSection) {
    contactSection.scrollIntoView({ behavior: 'smooth' });
  }

  // Usuwamy poprzednią trasę, jeśli istnieje
  if (routeLine) {
    map.removeLayer(routeLine);
  }

  const START_COORDS = [49.6230, 20.6950];

  routeLine = L.polyline([START_COORDS, [49.6100, 20.7050], [49.6000, 20.7180], PIZZERIA_COORDS], {
    color: '#b23b2b',
    weight: 6,
    opacity: 0.8,
    lineCap: 'round',
    lineJoin: 'round',
    dashArray: '10, 10'
  }).addTo(map);

  const startMarker = L.marker(START_COORDS).addTo(map)
    .bindPopup('Dojazd z: Centrum Nowego Sącza')
    .openPopup();

  map.fitBounds(routeLine.getBounds(), {
    padding: [40, 40]
  });

  showNotification('Wyznaczono trasę dojazdu na mapie!', 'navigation');
}

// ==========================================================================
// 9. Galeria Zdjęć (Lightbox)
// ==========================================================================
function openLightbox(imgSrc, captionText) {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');

  lightboxImg.src = imgSrc;
  caption.innerText = captionText;
  lightbox.classList.add('open');
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  lightbox.classList.remove('open');
}

// ==========================================================================
// 10. Inicjalizacja przy ładowaniu strony
// ==========================================================================
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeLightbox();
    closeShareModal();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  initMap();
  updatePopularTimesChart('wednesday');
});
