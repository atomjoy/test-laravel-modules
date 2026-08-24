// resources/js/app.ts
import { createApp, h, type DefineComponent } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createI18n } from 'vue-i18n';

// 1. Definicja struktury wiadomości tłumaczeń dla TypeScriptu
interface Schema {
    welcome: string;
    logout: string;
}

// 2. Przykładowe lokalne wiadomości (możesz też ładować je dynamicznie z plików JSON)
const messages = {
    pl: {
        welcome: 'Witaj w aplikacji!',
        logout: 'Wyloguj się'
    },
    en: {
        welcome: 'Welcome to the app!',
        logout: 'Log out'
    }
};

// 3. Inicjalizacja instancji i18n z pełnym typowaniem
const i18n = createI18n<[Schema], 'pl' | 'en'>({
    legacy: false, // Wymagane dla Composition API (<script setup>)
    locale: 'pl',  // Domyślny język
    fallbackLocale: 'en',
    messages,
});

createInertiaApp({
    resolve: (name: string) => {
        // Obsługa modułów: Inertia::render('Blog::Index');
        if (name.includes('::')) {
            const [module, page] = name.split('::');
            const modulePages = import.meta.glob<DefineComponent>('../../Modules/**/*.vue');            
            return resolvePageComponent(
                `../../Modules/${module}/resources/assets/js/pages/${page}.vue`,
                modulePages
            );
        }        
        // Domyślna lokalizacja
        const mainPages = import.meta.glob<DefineComponent>('./pages/**/*.vue');
        return resolvePageComponent(`./pages/${name}.vue`, mainPages);
    },
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) })
            .use(plugin)
            .use(i18n) // <-- Rejestracja i18n w aplikacji Vue
            .mount(el);
    },
});


// Translacje z laravel współdzielone
// npm install laravel-vue-i18n
// import { i18nVue } from 'laravel-vue-i18n';
// // i w metodzie setup():
// .use(i18nVue, { 
//     resolve: (lang: string) => import(`../../lang/${lang}.json`)
// })