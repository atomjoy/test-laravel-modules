<script setup lang="ts">
import { useForm } from '@inertiajs/vue3';

const form = useForm({
    title: '',
});

const submit = () => {
    form.post(route('blog.articles.store'), {
        onSuccess: () => {
            form.reset();
        },
    });
};
</script>

<template>
    <form @submit.prevent="submit">
        <input v-model="form.title" type="text" />
        <span v-if="form.errors.title">{{ form.errors.title }}</span>
        
        <button type="submit" :disabled="form.processing">Zapisz</button>
    </form>
</template>