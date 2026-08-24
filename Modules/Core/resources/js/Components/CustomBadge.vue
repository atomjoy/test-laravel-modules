<!-- Modules/Core/resources/js/Components/CustomBadge.vue --> 
<script setup lang="ts">
interface Props {
  variant?: 'success' | 'danger' | 'warning' | 'info' | 'neutral';
  icon?: string; // FontAwesome (np. 'fa-solid fa-check')
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'neutral',
  icon: ''
});
</script>

<template>
  <span class="custom-badge" :class="`custom-badge-${props.variant}`">    
    <i v-if="props.icon" :class="props.icon" class="custom-badge-icon"></i>    
    <slot />
  </span>
</template>

<style scoped>
/* Podstawowy wygląd odznaki */
.custom-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0.25rem 0.625rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}

.custom-badge-icon {
  font-size: 0.85rem;
}

/* --- SYSTEM WARIANTÓW KOLORYSTYCZNYCH UI --- */
.custom-badge-success {
  background-color: #def7ec;
  color: #03543f;
}

.custom-badge-danger {
  background-color: #fde8e8;
  color: #9b1c1c;
}

.custom-badge-warning {
  background-color: #fef3c7;
  color: #d97706;
}

.custom-badge-info {
  background-color: #e1effe;
  color: #1e429f;
}

.custom-badge-neutral {
  background-color: #f3f4f6;
  color: #374151;
}
</style>
