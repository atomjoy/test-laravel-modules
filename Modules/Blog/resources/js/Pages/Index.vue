<script setup lang="ts">
interface Post {
    id: number;
    title: string;
    content: string;
}

defineProps<{
    title: string;
    posts: Post[];
}>();
</script>

<template>
    <div class="p-6">
        <h1 class="text-2xl font-bold mb-4">{{ title }}</h1>

        <div class="space-y-4">            
            <div v-for="post in posts" :key="post.id" class="border p-4 rounded shadow">
                <h2 class="text-xl font-semibold">{{ post.title }}</h2>
                <p class="text-gray-600 mt-2">{{ post.content }}</p>
            </div>
        </div>
    </div>
</template>