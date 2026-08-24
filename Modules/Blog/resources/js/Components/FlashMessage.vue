<script setup lang="ts">
import { computed, watch } from 'vue';
import { usePage } from '@inertiajs/vue3';
import { CustomPageProps } from '../../../../Core/resources/assets/ts';

const page = usePage<CustomPageProps>();

const successMessage = computed(() => page.props.flash.success);
const errorMessage = computed(() => page.props.flash.error);
const warningMessage = computed(() => page.props.flash.warning);

watch(successMessage, (newMessage) => {
    if (newMessage) {
        console.log('Wywołaj toast:', newMessage);
        // Tutaj integracja z Twoim systemem powiadomień
    }
}, { immediate: true });
</script>

<template>
    <div class="admin-layout">
        <div v-if="successMessage" class="mb-4 p-4 bg-green-100 text-green-800 rounded border border-green-200">
            {{ successMessage }}
        </div>

        <div v-if="errorMessage" class="p-4 bg-red-100 text-red-800 rounded border border-red-200">
            {{ errorMessage }}
        </div>

        <div v-if="warningMessage" class="p-4 bg-amber-100 text-amber-500 rounded border border-amber-200">
            {{ warningMessage }}
        </div>

        <main>
            <slot />
        </main>
    </div>
</template>
