<script setup lang="typescript">
import { usePermission } from '@Modules/Core/resources/js/Composables/usePermission';

// Przykład użycia aliasu @Modules do zaimportowania np. wspólnego komponentu z innego modułu:
// import Button from '@Modules/Blog/resources/js/Components/Button.vue';

const { hasPermission } = usePermission();
</script>

<template>
    <div class="p-6">
        <h1 class="text-xl font-bold">Zarządzanie wpisami</h1>
        
        <button v-if="hasPermission('edit articles')" class="bg-blue-500 text-white p-2 rounded">
            Edytuj artykuł
        </button>
    </div>
</template>