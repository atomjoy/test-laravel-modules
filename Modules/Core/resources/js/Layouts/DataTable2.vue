<script setup lang="ts">
import { ref, computed, h, onMounted, onUnmounted, type Component, type VNode } from 'vue';
import CustomBadge from '@Modules/Core/resources/js/Components/CustomBadge.vue';

interface RawUser {
  id: number;
  name: string;
  email: string;
  role: 'Administrator' | 'Moderator' | 'Użytkownik';
  status_code: 'active' | 'pending' | 'banned';
  created_at: string; // Data w formacie Y-m-d H:i:s
}

interface ProcessedUser extends Omit<RawUser, 'status_code'> {
  status: VNode | string;
  raw_status_code: 'active' | 'pending' | 'banned'; // potrzebne do filtrowania
}

// Surowe dane pobrane z modułu Laravela
const rawItems = ref<RawUser[]>([
  { id: 1, name: 'Jan Kowalski', email: 'jan@wp.pl', role: 'Administrator', status_code: 'active', created_at: '2026-01-15 08:30:00' },
  { id: 2, name: 'Anna Nowak', email: 'anna@gmail.com', role: 'Moderator', status_code: 'pending', created_at: '2026-02-10 14:45:12' },
  { id: 3, name: 'Piotr Wiśniewski', email: 'piotr@o2.pl', role: 'Użytkownik', status_code: 'banned', created_at: '2026-04-20 11:15:00' },
  { id: 4, name: 'Marta Kowalczyk', email: 'marta@fit.pl', role: 'Użytkownik', status_code: 'active', created_at: '2026-04-24 09:00:25' },
]);

// --- STAN FILTRÓW ---
const searchQuery = ref<string>('');
const selectedRole = ref<string>('');
const selectedStatus = ref<string>('');
const dateFrom = ref<string>('');
const dateTo = ref<string>('');

  // Pomocnicza funkcja konwertująca format HTML (T) na format bazy danych (Y-m-d H:i:s)
const formatToDatabaseStyle = (dateTimeLocalString: string, isEndOfDay: boolean = false): string => {
  if (!dateTimeLocalString) return '';
  // Zamiana litery 'T' z inputu na spację i dodanie sekund
  const formatted = dateTimeLocalString.replace('T', ' ');
  return formatted.length === 16 ? `${formatted}:${isEndOfDay ? '59' : '00'}` : formatted;
};

const statusTemplates: Record<RawUser['status_code'], () => VNode> = {
  active: () => h(CustomBadge as Component, { variant: 'success', icon: 'fa-solid fa-circle-check' }, { default: () => h('span', 'Aktywny') }),
  pending: () => h(CustomBadge as Component, { variant: 'warning', icon: 'fa-solid fa-clock' }, { default: () => h('span', 'Oczekuje') }),
  banned: () => h(CustomBadge as Component, { variant: 'danger', icon: 'fa-solid fa-ban' }, { default: () => h('span', 'Zablokowany') }),
};

// --- SILNIK FILTRUJĄCY + MAPUJĄCY ---
const items = computed<ProcessedUser[]>(() => {
  // Przygotowanie dat w formacie Y-m-d H:i:s do porównania tekstowego/datowego
  const dbDateFrom = formatToDatabaseStyle(dateFrom.value, false);
  const dbDateTo = formatToDatabaseStyle(dateTo.value, true);

  // 1. Najpierw filtrujemy surowe dane
  const filtered = rawItems.value.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.value.toLowerCase()) || 
                          item.email.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesRole = selectedRole.value === '' || item.role === selectedRole.value;
    const matchesStatus = selectedStatus.value === '' || item.status_code === selectedStatus.value;

    // Filtrowanie po dacie (porównanie stringów działa idealnie przy formacie Y-m-d H:i:s)
    const matchesDateFrom = dbDateFrom === '' || item.created_at >= dbDateFrom;
    const matchesDateTo = dbDateTo === '' || item.created_at <= dbDateTo;

    return matchesSearch && matchesRole && matchesStatus && matchesDateFrom && matchesDateTo;
  });

  // 2. Następnie mapujemy przefiltrowane dane dodając komponenty h()
  return filtered.map((item): ProcessedUser => {
    const generateStatus = statusTemplates[item.status_code];
    return {
      id: item.id,
      name: item.name,
      email: item.email,
      role: item.role,
      created_at: item.created_at,
      raw_status_code: item.status_code,
      status: generateStatus ? generateStatus() : item.status_code
    };
  });
});

// Funkcja czyszcząca wszystkie filtry
const resetFilters = (): void => {
  searchQuery.value = '';
  selectedRole.value = '';
  selectedStatus.value = '';
  dateFrom.value = '';
  dateTo.value = '';
};

// Logika menu akcji (3 kropki)
const activeMenuId = ref<number | null>(null);
const toggleMenu = (id: number, event: MouseEvent): void => {
  event.stopPropagation();
  activeMenuId.value = activeMenuId.value === id ? null : id;
};

const closeAllMenus = () => { activeMenuId.value = null; };
onMounted(() => { document.addEventListener('click', closeAllMenus); });
onUnmounted(() => { document.removeEventListener('click', closeAllMenus); });
</script>

<template>
  <div class="table-container">
    
    <div class="table-header">
      <h2>Zarządzanie użytkownikami</h2>
      <button class="btn-primary"><i class="fa-solid fa-plus"></i> Dodaj</button>
    </div>

    <div class="filters-panel">
      <!-- Wyszukiwarka tekstowa -->
      <div class="filter-group search-group">
        <i class="fa-solid fa-magnifying-glass search-icon"></i>
        <input v-model="searchQuery" type="text" placeholder="Szukaj..." class="filter-input input-search" />
      </div>

      <div class="filter-group date-group">
        <input v-model="dateFrom" type="date" class="filter-input date-input" title="Data od" />
        <!-- <input v-model="dateFrom" type="datetime-local" class="filter-input date-input" title="Data od" /> -->
      </div>

      <div class="filter-group date-group">
        <input v-model="dateTo" type="date" class="filter-input date-input" title="Data do" />
        <!-- <input v-model="dateTo" type="datetime-local" class="filter-input date-input" title="Data do" /> -->
      </div>

      <!-- Selektywne filtry -->
      <div class="filter-group">
        <select v-model="selectedRole" class="filter-input">
          <option value="">Wszystkie role</option>
          <option value="Administrator">Administrator</option>
          <option value="Moderator">Moderator</option>
          <option value="Użytkownik">Użytkownik</option>
        </select>
      </div>

      <div class="filter-group">
        <select v-model="selectedStatus" class="filter-input">
          <option value="">Wszystkie statusy</option>
          <option value="active">Aktywny</option>
          <option value="pending">Oczekuje</option>
          <option value="banned">Zablokowany</option>
        </select>
      </div>

      <button v-if="searchQuery || selectedRole || selectedStatus || dateFrom || dateTo" @click="resetFilters" class="btn-reset">
        <i class="fa-solid fa-arrow-rotate-left"></i> Reset
      </button>
    </div>

    <!-- TABELA DANYCH -->
    <table class="responsive-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Imię i nazwisko</th>
          <th>Email</th>
          <th>Rola</th>
          <th>Data utworzenia</th>
          <th>Status</th>          
          <th>Akcje</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="items.length === 0">
          <td colspan="7" class="text-center no-data">
            <i class="fa-solid fa-folder-open"></i> Brak wyników.
          </td>
        </tr>
        
        <tr v-for="item in items" :key="item.id">
          <td data-label="ID">{{ item.id }}</td>
          <td data-label="Imię i nazwisko" class="font-bold">{{ item.name }}</td>
          <td data-label="Email">{{ item.email }}</td>
          <td data-label="Rola">{{ item.role }}</td>
          <td data-label="Data utworzenia" class="date-cell">{{ item.created_at }}</td> <!-- Nowa komórka -->
          <td data-label="Status"><component :is="item.status" /></td>
          <td data-label="Akcje" class="text-right actions-cell">
            <div class="action-dropdown-container">
              <button class="btn-trigger" @click="toggleMenu(item.id, $event)">
                <i class="fa-solid fa-ellipsis-vertical"></i>
              </button>
              <div v-if="activeMenuId === item.id" class="action-tooltip">
                <button class="tooltip-item btn-edit-action"><i class="fa-solid fa-pen-to-square"></i> Edytuj</button>
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-container {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;    
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e5e7eb;  
}

.table-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #111827;
}

/* --- PODSTAWOWE STYLE TABELI (DESKTOP) --- */
table {
  overflow: auto;
  display: block;
  width: 100%;
  max-width: 400px;
  height: 240px;
  margin: 0 auto;
  border-spacing: 0;
}

tbody tr {
  white-space: nowrap;
}

.responsive-table {  
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.95rem;
  overflow-y: scroll;
}

.responsive-table th,
.responsive-table td {
  display: block;
  padding: 1rem 1.25rem;
  color: #374151;
  break-inside: avoid;
}

.responsive-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #4b5563;
  text-transform: uppercase;
  font-size: 0.75rem;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #e5e7eb;
}

.responsive-table tbody tr {
  break-inside: avoid;
  page-break-inside: avoid;
  border-bottom: 1px solid #e5e7eb;
}

.responsive-table tbody tr:last-child {
  border-bottom: none;
}

.responsive-table tbody tr:hover {
  background-color: #f9fafb;
}

/* --- STYLIZACJA ELEMENTÓW POMOCNICZYCH --- */
.text-right { text-align: right; }
.font-bold { font-weight: 600; color: #111827; }

.badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}
.badge-success { background-color: #def7ec; color: #03543f; }
.badge-danger { background-color: #fde8e8; color: #9b1c1c; }

.btn-primary {
  background: #0060df;
  color: white;
  border: none;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;  
  line-height: normal;
}
.btn-edit, .btn-delete {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 0.25rem;
  margin-left: 0.5rem;
}

.actions-wrapper {
  display: flex;
  gap: 0.5rem; /* Elastyczny odstęp między ikonkami */
  justify-content: flex-end;
}

/* --- STYLIZACJA PRZYCISKÓW FONTAWESOME --- */
.actions-wrapper {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}

.btn-edit, .btn-delete {
  background: #f3f4f6; /* Jasnoszare tło dla lepszej klikalności */
  border: none;
  border-radius: 6px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 0.875rem; /* Rozmiar ikony */
  transition: all 0.2s ease;
}

/* Kolor i zachowanie dla edycji */
.btn-edit {
  color: #4b5563; /* Ciemnoszary domyślnie */
}
.btn-edit:hover {
  background-color: #e0f2fe; /* Niebieskawe tło na hover */
  color: #0284c7;
}

/* Kolor i zachowanie dla usuwania */
.btn-delete {
  color: #4b5563;
}
.btn-delete:hover {
  background-color: #fde8e8; /* Czerwonawe tło na hover */
  color: #e11d48;
}

/* --- MAGICZNA RESPONSYWNOŚĆ (MOBILE: poniżej 768px) --- */
@media (max-width: 767px) {
  /* Ukrywamy tradycyjny nagłówek tabeli */
  .responsive-table thead {
    display: none;
  }

  /* Przekształcamy tabelę, wiersze i komórki w bloki (karty) */
  .responsive-table, 
  .responsive-table tbody, 
  .responsive-table tr, 
  .responsive-table td {
    display: block;
    width: 100%;
  }

  /* Każdy wiersz staje się osobną, ładną kartą z odstępem */
  .responsive-table tr {
    padding: 1rem 0;
    border-bottom: 8px solid #f3f4f6; /* Gruba kreska rozdzielająca karty */
  }

  .responsive-table tr:last-child {
    border-bottom: none;
  }

  /* Układ wewnątrz karty: etykieta po lewej, wartość po prawej */
  .responsive-table td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 1.25rem;
    border: none;
    text-align: right;
  }

  /* Dynamiczne wstrzykiwanie nazw kolumn z atrybutu data-label="" */
  .responsive-table td::before {
    content: attr(data-label);
    font-weight: 600;
    color: #4b5563;
    text-align: left;
    font-size: 0.85rem;
    padding-right: 1rem;
  }

  /* Wyrównanie akcji (przycisków) na mobile */
  .responsive-table td.actions-cell {
    justify-content: space-between;
    border-top: 1px dashed #e5e7eb;
    margin-top: 0.5rem;
    padding-top: 0.75rem;
  }

  .responsive-table td.actions-cell {
    display: flex;
    justify-content: space-between; /* Etykieta po lewej, kontener ikonek po prawej */
    align-items: center;
    border-top: 1px dashed #e5e7eb;
    margin-top: 0.5rem;
    padding-top: 0.75rem;
  }

  /* Wymuszamy, by na mobile kontener trzymał ikony blisko siebie */
  .responsive-table td.actions-cell .actions-wrapper {
    justify-content: flex-end;
    flex: initial; /* Zapobiega rozciąganiu się na całą szerokość */
  }
}

/* --- KONTENER DROPDOWNA --- */
.action-dropdown-container {
  position: relative;
  display: inline-block;
}

/* Przycisk 3 kropek */
.btn-trigger {
  background: none;
  border: none;
  color: #6b7280;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
  font-size: 1.1rem;
}

.btn-trigger:hover {
  background-color: #f3f4f6;
  color: #111827;
}

/* --- PŁYWAJĄCY TOOLTIP (MENU POPOVER) --- */
.action-tooltip {  
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 0.25rem;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  z-index: 50; /* Wysoki z-index, aby menu "lewitowało" nad innymi wierszami */
  min-width: 130px;
  overflow: hidden;
  animation: fadeIn 0.15s ease-out;
}

.action-tooltip.open-up {
  top: auto;
  bottom: 100%;
  margin-top: 0;
  margin-bottom: 0.25rem;
  transform-origin: bottom right;
  animation: fadeInMoveUp 0.15s ease-out;
}

/* Opcjonalna, ładniejsza animacja wysuwania w górę */
@keyframes fadeInMoveUp {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Pojedynczy wiersz wewnątrz menu */
.tooltip-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 1rem;
  background: none;
  border: none;
  font-size: 0.875rem;
  color: #374151;
  cursor: pointer;
  text-align: left;
  transition: background-color 0.15s;
}

.tooltip-item i {
  width: 16px; /* Blokada szerokości ikony dla równego wyrównania tekstu */
  text-align: center;
}

/* Efekty hover dla konkretnych akcji */
.btn-edit-action:hover {
  background-color: #f0fdf4;
  color: #16a34a;
}

.btn-delete-action:hover {
  background-color: #fef2f2;
  color: #dc2626;
}

/* Animacja pojawiania się */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}

/* --- DOPASOWANIE DLA WERSJI MOBILNEJ (< 768px) --- */
@media (max-width: 767px) {
  .responsive-table td.actions-cell {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px dashed #e5e7eb;
    margin-top: 0.5rem;
    padding-top: 0.75rem;
  }

  /* Na mobile przesuwamy tooltip lekko w lewo, aby nie wychodził poza ekran smartfona */
  .action-tooltip {
    right: 0;
    top: auto;
    bottom: 100%; /* Nadpisanie: wyświetla się nad kropkami, jeśli na dole brakuje miejsca */
    margin-bottom: 0.25rem;
  }
}

/* --- PANEL FILTRÓW --- */
.filters-panel {
  display: flex;
  gap: 1rem;
  align-items: center;
  padding: 1rem 1.25rem;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  flex-wrap: wrap; /* Pozwala na zawijanie filtrów na mniejszych ekranach */
}

.filter-group {
  position: relative;
  flex: 1;
  min-width: 160px; /* Minimalna szerokość selektora */
}

/* Wyszukiwarka tekstowa dostaje więcej przestrzeni */
.filter-group.search-group {
  flex: 2;
  min-width: 250px;
}

/* Wspólne style dla inputów i selectów */
.filter-input {
  width: 100%;
  padding: 0.55rem 0.75rem;
  font-size: 0.875rem;
  color: #374151;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.filter-input:focus {
  border-color: #0060df;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

/* Pozycjonowanie ikony lupy w wyszukiwarce */
.input-search {
  padding-left: 2.25rem;
}

.search-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 0.9rem;
  pointer-events: none;
}

/* Przycisk Reset */
.btn-reset {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  color: #4b5563;
  padding: 0.55rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reset:hover {
  background-color: #f3f4f6;
  color: #111827;
  border-color: #9ca3af;
}

/* Komunikat o braku danych */
.no-data {
  padding: 3rem !important;
  color: #6b7280;
  font-size: 1rem;
}
.no-data i {
  display: block;
  font-size: 2rem;
  color: #d1d5db;
  margin-bottom: 0.75rem;
}

/* Przycisk nagłówka z ikoną plusa */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #0060df;
  color: white;
  border: none;
  padding: 0.55rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  font-size: 0.875rem;
}

/* --- RESPONSYWNOŚĆ DLA MOBILE (< 768px) --- */
@media (max-width: 767px) {
  .filters-panel {
    flex-direction: column; /* Filtry jeden pod drugim na telefonie */
    align-items: stretch;
    gap: 0.75rem;
  }

  .filter-group, .filter-group.search-group {
    width: 100%;
    flex: none;
  }
  
  .btn-reset {
    justify-content: center;
    width: 100%;
  }
}

@media (min-width: 768px) {
  /* Zamieniamy domyślny układ tabeli na grid, aby kontrolować wiersze */
  .responsive-table {
    display: table; /* Pozwala zachować właściwości obramowania i tła */
    width: 100%;
    border-collapse: collapse;
  }

  /* Definiujemy proporcje kolumn dla każdego wiersza nagłówka i ciała tabeli */
  .responsive-table thead tr,
  .responsive-table tbody tr {
    display: grid;
    /* 
      1. max-content: Pierwsza kolumna (ID) jest tak mała, jak to możliwe.
      2. repeat(3, 1fr): Kolejne 3 kolumny (Imię, Email, Rola) są IDEALNIE równe.
      3. 1fr: Kolumna statusu zajmuje taką samą szerokość jak poprzednie.
      4. max-content: Ostatnia kolumna (Akcje) kurczy się do szerokości ikony 3 kropek.
    */
    grid-template-columns: max-content 1fr 1fr 1fr 1fr max-content;
    align-items: center; /* Centrowanie zawartości w pionie */
  }

  /* Resetujemy domyślne zachowanie komórek, aby słuchały się grida */
  .responsive-table th,
  .responsive-table td {
    display: block;
    padding: 1rem 1.25rem;
    box-sizing: border-box;
  }

  /* Zapewniamy, że nagłówki tekstowe wyrównują się do lewej, a akcje do prawej */
  .responsive-table th {
    text-align: left;
  }
  .responsive-table th.text-right,
  .responsive-table td.text-right {
    text-align: right;
    justify-content: flex-end;
  }
}

/* --- NOWY, DWURZĘDOWY UKŁAD PANELU FILTRÓW --- */
.filters-panel {
  display: grid;
  grid-template-columns: 1fr; /* Domyślnie na mobile wszystko w jednej kolumnie */
  gap: 1rem;
  padding: 1.25rem;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

/* --- UKŁAD DLA DESKTOPU (od 768px szerokości ekranu) --- */
@media (min-width: 768px) {
  .filters-panel {
    /* 
      Definiujemy siatkę: 
      - Pierwszy rząd (wyszukiwarka) zajmie całą szerokość.
      - Drugi rząd automatycznie podzieli się na 4 równe kolumny dla filtrów i 1 na przycisk resetu.
    */
    grid-template-columns: repeat(4, 1fr) max-content;
  }

  /* Wyszukiwarka tekstowa dostaje rozkaz rozciągnięcia się na CAŁĄ szerokość pierwszego rzędu */
  .filter-group.search-group {
    grid-column: 1 / -1; /* Od pierwszej do ostatniej kolumny */
  }
}

/* --- REPREZENTACJA INPUTÓW Z TWÓJM KOLOREM #0060df --- */
.filter-input {
  width: 100%;
  padding: 0.55rem 0.75rem;
  font-size: 0.875rem;
  color: #374151;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.2s, box-shadow 0.2s;
}

/* Podświetlenie fokusowe z Twoim kolorem */
.filter-input:focus {
  border-color: #0060df;
  box-shadow: 0 0 0 3px rgba(0, 96, 223, 0.15);
}

.filter-group {
  position: relative;
}

.input-search {
  padding-left: 2.25rem;
}

.search-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
  font-size: 0.9rem;
  pointer-events: none;
}

.btn-reset {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #ffffff;
  border: 1px solid #d1d5db;
  color: #4b5563;
  padding: 0.55rem 1.25rem;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  height: 100%; /* Dopasowanie wysokości do selectów obok */
  white-space: nowrap;
}

.btn-reset:hover {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

</style>
