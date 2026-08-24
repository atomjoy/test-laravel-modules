<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3'

const isSidebarOpen = ref(false);
const isUserMenuOpen = ref(false);

const toggleUserMenu = (event) => {
  event.stopPropagation();
  isUserMenuOpen.value = !isUserMenuOpen.value;
};

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <div class="header-left">        
        <button class="menu-toggle" @click="toggleSidebar" aria-label="Przełącz menu">☰</button>

        <div class="logo">
          <a href="/">
            <svg class="logo-svg" viewBox="0 0 24 24" xmlns="http://w3.org">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
          </a>
        </div>
      </div>

      <nav aria-label="Nawigacja profilu użytkownika" class="header-nav">
        <ul>
          <li><a href="/powiadomienia">🔔 Powiadomienia</a></li>
          <li><a href="/profil">Konto</a></li>
          <li><a href="/wyloguj">Wyloguj</a></li>
        </ul>
      </nav>
    </header>

    <div 
      v-if="isSidebarOpen" 
      class="sidebar-overlay" 
      :class="{ 'is-active': isSidebarOpen }"
      @click="toggleSidebar"
    ></div>

    <div class="app-body">
      <aside class="app-sidebar" :class="{ 'is-open': isSidebarOpen }">
        <nav aria-label="Główne menu aplikacji" class="sidebar-nav">
            <ul>
                <li>
                <a href="/dashboard" class="active">
                    <i class="fa-solid fa-chart-pie sidebar-icon"></i> Dashboard
                </a>
                </li>
                <li>
                <a href="/blog">
                    <i class="fa-solid fa-file-pen sidebar-icon"></i> Blog
                </a>
                </li>
                <li>
                <a href="/sklep">
                    <i class="fa-solid fa-cart-shopping sidebar-icon"></i> Sklep
                </a>
                </li>
                <li>
                <a href="/ustawienia">
                    <i class="fa-solid fa-sliders sidebar-icon"></i> Ustawienia
                </a>
                </li>
            </ul>
        </nav>

        <!-- NOWOŚĆ: WIDGET UŻYTKOWNIKA NA DOLE SIDEBARA -->
        <div class="sidebar-user-widget">
          <!-- Przycisk wyzwalający (Avatar + Dane) -->
          <button 
            class="user-trigger-btn" 
            @click="toggleUserMenu"
            :aria-expanded="isUserMenuOpen"
          >
            <div class="user-avatar">
              <!-- Możesz wstawić tag <img> jeśli masz zdjęcie, tu używamy inicjałów -->
              <span>JK</span>
            </div>
            <div class="user-info">
              <span class="user-name">Jan Kowalski</span>
              <span class="user-role">Administrator</span>
            </div>
            <i class="fa-solid fa-chevron-up arrow-icon" :class="{ 'rotate': isUserMenuOpen }"></i>
          </button>

          <!-- Pływające menu otwierane DO GÓRY (Popover) -->
          <div v-if="isUserMenuOpen" class="user-dropdown-menu">
            <a href="/ustawienia" class="dropdown-item">
              <i class="fa-solid fa-gear"></i> Ustawienia konta
            </a>
            <a href="/profil" class="dropdown-item">
              <i class="fa-solid fa-user"></i> Mój profil
            </a>
            <div class="dropdown-divider"></div>
            <!-- W Laravel/Inertia zamień na komponent <Link method="post" as="button"> -->
            <a href="/wyloguj" class="dropdown-item text-danger">
              <i class="fa-solid fa-right-from-bracket"></i> Wyloguj się
            </a>
          </div>
        </div>
      </aside>

      <main class="app-main">
        <div class="content-wrapper">          
          <slot />
        </div>
      </main>
    </div>

    <footer class="app-footer">
      <p>&copy; 2026 Twoja Firma. Wszelkie prawa zastrzeżone.</p>
     
      <nav aria-label="Nawigacja stopki" class="footer-nav">
        <ul>
          <li><a href="/regulamin">Regulamin</a></li>
          <li><a href="/polityka-prywatnosci">Prywatność</a></li>
          <li><a href="/pomoc">Pomoc</a></li>
        </ul>
      </nav>
    </footer>

  </div>
</template>

<style scoped>
.logo {
  display: flex;
  align-items: center;
}

.logo a {
  display: flex;
  align-items: center;
}

.logo-img {
  height: 24px;       /* Dopasowanie wysokości do paska 60px */
  width: auto;         /* Zachowanie proporcji logo */
  display: block;
}

.logo-svg {
  width: 28px;
  height: 28px;
  display: block;
}

.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1.5rem;
  background-color: #1f2937;
  color: white;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

/* Przycisk hamburgera */
.menu-toggle {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  display: block; /* Widoczny domyślnie na mobile */
}

.app-body {
  display: flex;
  flex: 1;
  margin-top: 60px; /* Przesunięcie w dół o wysokość fixed nagłówka */
}

/* --- MOBILE: SIDEBAR JAKO UKRYWANY PANEL --- */
.app-sidebar {
  position: fixed;
  top: 60px;
  left: 0;
  bottom: 0;
  width: 260px;
  background-color: #f3f4f6;
  border-right: 1px solid #e5e7eb;
  padding: 1.5rem 1rem; /* Zmniejszony padding boczny dla lepszego układu */
  z-index: 90;
  transform: translateX(-100%);
  transition: transform 0.3s ease-in-out;
  
  /* KLUCZOWE: Flexbox pozwala zepchnąć widget na dół */
  display: flex;
  flex-direction: column;
  justify-content: space-between; 
}

.sidebar-nav {
  flex: 1; /* Zajmuje całą wolną przestrzeń, spychając dół */
  margin-bottom: 2rem;
}

/* Klasa aktywowana przez Vue po kliknięciu hamburgera */
.app-sidebar.is-open {
  transform: translateX(0); /* Wysunięcie zza krawędzi */
}

/* Ciemne tło blokujące resztę ekranu na mobile */
.sidebar-overlay {
  display: none;
  position: fixed;
  top: 60px;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 80;
}
.sidebar-overlay.is-active {
  display: block;
}

.app-main {
  flex: 1;
  padding: 1.5rem;
  background-color: #ffffff;
  width: 100%;
}

.app-footer {
  display: flex;
  justify-content: space-between;
  padding: 1rem 1.5rem;
  background-color: #f9fafb;
  border-top: 1px solid #e5e7eb;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  gap: 1rem;
}
.sidebar-nav ul {
  flex-direction: column;
}

/* --- DESKTOP: PRZYWRÓCENIE KLASYCZNEGO UKŁADU --- */
@media (min-width: 768px) {
  .menu-toggle {
    display: none; /* Ukryj hamburger na dużym ekranie */
  }

  .sidebar-overlay {
    display: none !important; /* Brak tła na desktopie */
  }

  .app-sidebar {
    position: sticky; /* Sidebar przewija się naturalnie ze stroną, zamiast wisieć w powietrzu */
    top: 60px;
    height: calc(100vh - 60px);
    transform: translateX(0); /* Zawsze widoczny */
    transition: none;
  }
}

/* --- STYLE WIDGETU UŻYTKOWNIKA --- */
.sidebar-user-widget {
  position: relative; /* Baza dla absolute menu otwierającego się w górę */
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.user-trigger-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: none;
  border: none;
  padding: 0.5rem;
  border-radius: 8px;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.2s;
}

.user-trigger-btn:hover {
  background-color: #e5e7eb;
}

/* Okrągły Avatar */
.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background-color: #0060df;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
  flex-shrink: 0;
}

/* Dane tekstowe */
.user-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 0.75rem;
  color: #6b7280;
}

/* Mała strzałka po prawej */
.arrow-icon {
  font-size: 0.75rem;
  color: #9ca3af;
  transition: transform 0.2s;
}
.arrow-icon.rotate {
  transform: rotate(180deg); /* Obrót strzałki po otwarciu */
}

/* --- MENU DROPDOWN (OTWIERANE W GÓRĘ) --- */
.user-dropdown-menu {
  position: absolute;
  bottom: 100%; /* Wyświetla menu NAD przyciskiem */
  left: 0;
  right: 0;
  margin-bottom: 0.5rem;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 -4px 6px -1px rgba(0, 0, 0, 0.05), 0 -2px 4px -1px rgba(0, 0, 0, 0.03);
  z-index: 110;
  overflow: hidden;
  animation: slideUp 0.15s ease-out;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #374151;
  text-decoration: none;
  font-size: 0.875rem;
  transition: background-color 0.15s;
}

.dropdown-item:hover {
  background-color: #f3f4f6;
}

.dropdown-item i {
  color: #9ca3af;
  width: 16px;
  text-align: center;
}

/* Linia rozdzielająca dla sekcji Logout */
.dropdown-divider {
  height: 1px;
  background-color: #e5e7eb;
  margin: 0.25rem 0;
}

/* Czerwony akcent dla przycisku wylogowania */
.dropdown-item.text-danger {
  color: #dc2626;
}
.dropdown-item.text-danger:hover {
  background-color: #fef2f2;
}
.dropdown-item.text-danger i {
  color: #dc2626;
}

/* Animacja wysuwania w górę */
@keyframes slideUp {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* --- REPREZENTACJA DESKTOP (od 768px) --- */
@media (min-width: 768px) {
  .app-sidebar {
    position: sticky;
    top: 60px;
    height: calc(100vh - 60px);
    transform: translateX(0) !important;
    transition: none;
  }
}

/* --- STYLE LINKÓW W SIDEBARZE --- */
.sidebar-nav ul {
  display: flex;
  flex-direction: column;
  gap: 0.25rem; /* Delikatny odstęp między pozycjami menu */
  list-style: none;
  padding: 0;
  margin: 0;
}

.sidebar-nav a {
  display: flex;
  align-items: center;
  gap: 0.85rem; /* Odstęp między ikoną a tekstem */
  padding: 0.75rem 1rem;
  color: #4b5563; /* Szary kolor tekstu */
  text-decoration: none;
  font-size: 0.925rem;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.2s ease;
  line-height: 0;
}

/* Klasa dla samej ikony FontAwesome */
.sidebar-icon {
  font-size: 1.1rem;
  color: #9ca3af; /* Jaśniejszy szary dla ikon w stanie spoczynku */
  width: 20px; /* Stała szerokość blokuje rozjeżdżanie się tekstu */
  text-align: center;
  transition: color 0.2s ease;
}

/* Efekt najechania myszką (Hover) */
.sidebar-nav a:hover {
  background-color: #e5e7eb;
  color: #111827;
}

.sidebar-nav a:hover .sidebar-icon {
  color: #4b5563;
}

/* Stan aktywny (Aktualnie wybrana strona) */
.sidebar-nav a.active {
  background-color: #0060df; /* Niebieskie tło aktywnego elementu */
  color: #ffffff;
  font-weight: 600;
}

.sidebar-nav a.active .sidebar-icon {
  color: #ffffff; /* Biała ikona na aktywnym tle */
}
</style>