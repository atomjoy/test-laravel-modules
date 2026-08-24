<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, h, type Component, type VNode } from 'vue';
import CustomBadge from '@Modules/Core/resources/js/Components/CustomBadge.vue';

// 1. Definicja interfejsu dla surowych danych z Laravela
interface RawUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status_code: 'active' | 'pending' | 'banned'; // sztywne typowanie kodów
}

// 2. Definicja interfejsu dla danych już przetworzonych przez Vue (do tabeli)
interface ProcessedUser extends Omit<RawUser, 'status_code'> {
  status: VNode | string; // status będzie obiektem VNode z h() lub zwykłym tekstem
}

// Surowe dane (np. propsy z Inertia)
const rawItems = ref<RawUser[]>([
  { id: 1, name: 'Jan Kowalski', email: 'jan@wp.pl', role: 'Administrator', status_code: 'active' },
  { id: 2, name: 'Anna Nowak', email: 'anna@gmail.com', role: 'Moderator', status_code: 'pending' },
  { id: 3, name: 'Piotr Wiśniewski', email: 'piotr@o2.pl', role: 'Użytkownik', status_code: 'banned' },
]);

// 3. Otypowanie słownika statusów
// Record<Klucz, Wartość> wymusza, by każdy status z unii 'active' | 'pending' | 'banned' miał swoją funkcję zwracającą VNode
const statusTemplates: Record<RawUser['status_code'], () => VNode> = {
  active: () => h(CustomBadge as Component, { variant: 'success', icon: 'fa-solid fa-circle-check' }, {
    // NAPRAWA: Zamiast samego stringa 'Aktywny', owijamy go w h('span', ...)
    default: () => h('span', 'Aktywny')
  }),
  pending: () => h(CustomBadge as Component, { variant: 'warning', icon: 'fa-solid fa-clock' }, {
    default: () => h('span', 'Oczekuje')
  }),
  banned: () => h(CustomBadge as Component, { variant: 'danger', icon: 'fa-solid fa-ban' }, {
    default: () => h('span', 'Zablokowany')
  }),
};

// 4. Pętla mapująca z jawnym typem zwracanym computed
const items = computed<ProcessedUser[]>(() => {
  return rawItems.value.map((item): ProcessedUser => {
    const generateStatus = statusTemplates[item.status_code];
    
    return {
      id: item.id,
      name: item.name,
      email: item.email,
      role: item.role,
      status: generateStatus ? generateStatus() : item.status_code
    };
  });
});

// Ex 1
// const statusTemplates = {
//   active: () => h('span', { class: 'badge badge-success' }, [
//     h('i', { class: 'fa-solid fa-circle-check', style: { marginRight: '6px' } }),
//     'Aktywny'
//   ]),
//   pending: () => h('span', { class: 'badge', style: { backgroundColor: '#fef3c7', color: '#d97706' } }, [
//     h('i', { class: 'fa-solid fa-clock', style: { marginRight: '6px' } }),
//     'Oczekuje'
//   ]),
//   banned: () => h('span', { class: 'badge badge-danger' }, [
//     h('i', { class: 'fa-solid fa-ban', style: { marginRight: '6px' } }),
//     'Zablokowany'
//   ]),
// };

// const items = computed(() => {
//   return rawItems.value.map(item => {
//     // Pobierz odpowiedni szablon na podstawie kodu statusu z bazy
//     const generateStatus = statusTemplates[item.status_code];

//     return {
//       ...item,
//       // Jeśli kod statusu istnieje w słowniku, wywołaj h(), w przeciwnym razie zostaw string
//       status: generateStatus ? generateStatus() : item.status_code
//     };
//   });
// });

// const premiumStatus = h(
//   'span', 
//   { class: 'badge badge-success', style: { display: 'inline-flex', alignItems: 'center', gap: '5px' } }, 
//   [
//     h('i', { class: 'fa-solid fa-star', style: { color: '#fbbf24' } }),
//     'Premium'
//   ]
// );

// const items = ref([
//   { id: 1, name: 'Jan Kowalski', email: 'jan@wp.pl', role: 'Administrator', status: 'Aktywny' },
//   { id: 2, name: 'Anna Nowak', email: 'anna@gmail.com', role: 'Moderator', status: premiumStatus }, // Przekazanie komponentu h()
//   { id: 3, name: 'Piotr Wiśniewski', email: 'piotr@o2.pl', role: 'Użytkownik', status: 'Zablokowany' },
// ]);

// Przykładowe dane z modułów Laravela (np. użytkownicy lub posty)
// const items = ref([
//   { id: 1, name: 'Jan Kowalski', email: 'jan@wp.pl', role: 'Administrator', status: 'Aktywny' },
//   { id: 2, name: 'Anna Nowak', email: 'anna@gmail.com', role: 'Moderator', status: 'Aktywny' },
//   { id: 3, name: 'Piotr Wiśniewski', email: 'piotr@o2.pl', role: 'Użytkownik', status: 'Zablokowany' },
// ]);

// Typowanie logiki menu akcji
const activeMenuId = ref<number | null>(null);
const toggleMenu = (id: number, event: MouseEvent): void => {
  event.stopPropagation();
  activeMenuId.value = activeMenuId.value === id ? null : id;
};

// Przechowuje ID wiersza, którego menu jest aktualnie otwarte (null = wszystkie zamknięte)
// const activeMenuId = ref(null);

// Przełączanie widoczności menu dla danego wiersza
// const toggleMenu = (id, event) => {
//   event.stopPropagation(); // Zapobiega natychmiastowemu zamknięciu przez kliknięcie w dokument
//   if (activeMenuId.value === id) {
//     activeMenuId.value = null;
//   } else {
//     activeMenuId.value = id;
//   }
// };

// Funkcja zamykająca menu przy kliknięciu gdziekolwiek indziej na stronie
const closeAllMenus = () => {
  activeMenuId.value = null;
};

// Nasłuchiwanie kliknięć na całym dokumencie
onMounted(() => {
  document.addEventListener('click', closeAllMenus);
});

onUnmounted(() => {
  document.removeEventListener('click', closeAllMenus);
});
</script>

<template>
  <div class="table-container">
    
    <!-- Nagłówek nad tabelą (Opcjonalny) -->
    <div class="table-header">
      <h2>Lista użytkowników</h2>
      <button class="btn-primary">+ Dodaj</button>
    </div>

    <!-- Główna struktura tabeli -->
    <table class="responsive-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Imię i nazwisko</th>
          <th>Email</th>
          <th>Rola</th>
          <th>Status</th>
          <th class="text-right">Akcje</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in items" :key="item.id">
          <!-- Atrybut data-label jest KLUCZOWY dla wersji mobilnej CSS -->
          <td data-label="ID">{{ item.id }}</td>
          <td data-label="Imię i nazwisko" class="font-bold">{{ item.name }}</td>
          <td data-label="Email">{{ item.email }}</td>
          <td data-label="Rola">{{ item.role }}</td>
          <td data-label="Status">
            <component :is="item.status" />
            <!-- <component v-if="typeof item.status === 'object'" :is="item.status" />
            <span 
                v-else 
                class="badge" 
                :class="item.status === 'Aktywny' ? 'badge-success' : 'badge-danger'"
            >
                {{ item.status }}
            </span> -->
          </td>
          <td data-label="Akcje" class="text-right actions-cell">            
            <div class="actions-wrapper">
                <div class="action-dropdown-container">                    
                    <!-- Przycisk z 3 kropkami -->
                    <button 
                        class="btn-trigger" 
                        @click="toggleMenu(item.id, $event)" 
                        :aria-expanded="activeMenuId === item.id"
                        aria-label="Otwórz menu akcji"
                    >
                        <i class="fa-solid fa-ellipsis-vertical"></i>
                    </button>

                    <!-- Pływające menu (Tooltip / Popover) -->
                    <div 
                        v-if="activeMenuId === item.id" 
                        class="action-tooltip"
                        :class="{ 'open-up': index >= items.length - 2 }"
                    >
                        <button class="tooltip-item btn-edit-action">
                            <i class="fa-solid fa-pen-to-square"></i> Edytuj
                        </button>
                        <button class="tooltip-item btn-delete-action">
                            <i class="fa-solid fa-trash-can"></i> Usuń
                        </button>
                    </div>
                </div>

                <!-- <button class="btn-edit" aria-label="Edytuj">✏️</button>
                <button class="btn-delete" aria-label="Usuń">🗑️</button> -->
                
                <!-- Ikona edycji (ołówek) -->
                <!-- <button class="btn-edit" aria-label="Edytuj">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button> -->
                <!-- Ikona usuwania (kosz) -->
                <!-- <button class="btn-delete" aria-label="Usuń">
                    <i class="fa-solid fa-trash-can"></i>
                </button> -->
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
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);  
  /* overflow: hidden; */
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  border-bottom: 1px solid #e5e7eb;
}

.table-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #111827;
}

/* --- PODSTAWOWE STYLE TABELI (DESKTOP) --- */
.responsive-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 0.95rem;
}

.responsive-table th,
.responsive-table td {
  padding: 1rem 1.25rem;
  color: #374151;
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
</style>
