<script setup lang="ts">
import { usePermission } from '@Modules/Core/resources/js/Composables/usePermission';

const { hasRole, hasResourcePermission } = usePermission();
</script>

<template>
    <div>
        <!-- Sekcja tylko dla Admina (Rola globalna) -->
        <div v-if="hasRole('admin')">
            Panel Administratora
            
            <button v-if="hasResourcePermission('update')">
                Edytuj ten artykuł
            </button>
            
            <button v-if="hasResourcePermission('delete')">
                Usuń ten artykuł
            </button>
        </div>
    </div>
</template>