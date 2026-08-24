import { createApp, h, type DefineComponent } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name: string) => {
        // Inertia::render('Blog::Website/Index'); -> Modules/Blog/resources/js/Pages/Website/Index.vue
        if (name.includes('::')) {
            const [module, page] = name.split('::');
            // Module pages
            return resolvePageComponent(
                `../../Modules/${module}/resources/js/Pages/${page}.vue`,                
                import.meta.glob<DefineComponent>('../../Modules/**/resources/js/Pages/**/*.vue')
            );
        }
        // Main pages
        return resolvePageComponent(`./pages/${name}.vue`, import.meta.glob<DefineComponent>('./pages/**/*.vue'));
    },        
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) })
            .use(plugin)
            .mount(el);
    },
    progress: {
        color: '#4B5563',
    },
});