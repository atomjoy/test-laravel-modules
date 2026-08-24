<script setup lang="ts">
import AppLayout from '@Core/Layouts/AppLayout.vue';
import DataTable from '@Core/Layouts/DataTable.vue';

interface Article {
    id: number;
    title: string;
    content: string;
}

defineProps<{
    title: string;
    resources: Article[];
}>();
</script>

<template>
    <AppLayout>
        <div class="p-6">
            <h1 class="text-2xl font-bold mb-4">{{ title }}</h1>

            <div class="space-y-4">            
                <div v-for="item in resources" :key="item.id" class="border p-4 rounded shadow">
                    <h2 class="text-xl font-semibold">{{ item.title }}</h2>
                    <p class="text-gray-600 mt-2">{{ item.content }}</p>
                </div>
            </div>
        </div>

        <DataTable />
    </AppLayout>
</template>