// resources/js/app.ts
import { createApp, h, type DefineComponent } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createI18n } from 'vue-i18n';

type LocaleMessages = Record<string, any>;

function loadAllMessages(): Record<string, LocaleMessages> {
    const combinedMessages: Record<string, LocaleMessages> = {};

    // 1. Główne tłumaczenia aplikacji (np. ./lang/pl.json) -> trafiają bezpośrednio do roota
    const mainLangFiles = import.meta.glob<LocaleMessages>('./lang/*.json', { eager: true });
    for (const path in mainLangFiles) {
        const matched = path.match(/\/([^/]+)\.json$/);
        if (matched) {
            const locale = matched[1];
            const fileContent = (mainLangFiles[path] as any).default || mainLangFiles[path];
            
            combinedMessages[locale] = {
                ...combinedMessages[locale],
                ...fileContent
            };
        }
    }

    // 2. Modułowe tłumaczenia (np. ../../Modules/Blog/resources/assets/lang/pl.json)
    const moduleLangFiles = import.meta.glob<LocaleMessages>('../../Modules/**/resources/assets/lang/*.json', { eager: true });
    for (const path in moduleLangFiles) {
        // Dynamicznie wyciągamy [Nazwę Modułu] oraz [Kod Języka] ze ścieżki pliku
        // Regex wyciąga np. "Blog" z grupy 1 oraz "pl" z grupy 2
        const matched = path.match(/\/Modules\/([^/]+)\/.*\/([^/]+)\.json$/);
        
        if (matched) {
            const moduleName = matched[1]; // np. "Blog"
            const locale = matched[2];     // np. "pl"
            const fileContent = (moduleLangFiles[path] as any).default || moduleLangFiles[path];

            if (!combinedMessages[locale]) {
                combinedMessages[locale] = {};
            }

            // Automatyczne mapowanie: NazwaModułu -> Reszta struktury JSONa
            combinedMessages[locale][moduleName] = {
                ...combinedMessages[locale][moduleName],
                ...fileContent // Cały czysty JSON wpada pod klucz modułu
            };
        }
    }

    return combinedMessages;
}

// Inicjalizacja i18n
const i18n = createI18n({
    legacy: false,
    locale: 'pl',
    fallbackLocale: 'en',
    messages: loadAllMessages(),
});

// Reszta kodu createInertiaApp pozostaje bez zmian...
createInertiaApp({
    resolve: (name: string) => {
        if (name.includes('::')) {
            const [module, page] = name.split('::');
            const modulePages = import.meta.glob<DefineComponent>('../../Modules/**/*.vue');
            return resolvePageComponent(`../../Modules/${module}/resources/js/Pages/${page}.vue`, modulePages);
        }
        const mainPages = import.meta.glob<DefineComponent>('./pages/**/*.vue');
        return resolvePageComponent(`./pages/${name}.vue`, mainPages);
    },
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) }).use(plugin).use(i18n).mount(el);
    },
});

// Json
// {
//   "cart": "Koszyk",
//   "checkout": "Kasa"
// }

// Vue
// <template>
//     <p>{{ $t('Shop.cart') }}</p> <!-- Wyświetli: Koszyk -->
//     <p>{{ $t('Shop.checkout') }}</p> <!-- Wyświetli: Kasa -->
// </template>