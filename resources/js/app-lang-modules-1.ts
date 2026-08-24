// resources/js/app.ts
import { createApp, h, type DefineComponent } from 'vue';
import { createInertiaApp } from '@inertiajs/vue3';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createI18n } from 'vue-i18n';

// 1. Deklaracja typów dla dynamicznie ładowanych modułów językowych JSON
type LocaleMessages = Record<string, any>;

// 2. Funkcja automatycznie zbierająca i łącząca pliki JSON z aplikacji oraz modułów
function loadAllMessages(): Record<string, LocaleMessages> {
    const combinedMessages: Record<string, LocaleMessages> = {};

    // Skanujemy pliki JSON z głównej aplikacji (np. resources/js/lang/pl.json)
    const mainLangFiles = import.meta.glob<LocaleMessages>('./lang/*.json', { eager: true });
    
    // Skanujemy pliki JSON z każdego modułu (np. Modules/Blog/resources/assets/lang/pl.json)
    const moduleLangFiles = import.meta.glob<LocaleMessages>('../../Modules/**/resources/assets/lang/*.json', { eager: true });

    // Funkcja pomocnicza do parsowania i scalania słowników
    const mergeFiles = (files: Record<string, { default: LocaleMessages } | LocaleMessages>) => {
        for (const path in files) {
            // Wyciągamy kod języka z nazwy pliku (np. "pl" z "/ścieżka/pl.json")
            const matched = path.match(/\/([^/]+)\.json$/);
            if (matched && matched[1]) {
                const locale = matched[1];
                
                // Odczytujemy zawartość pliku JSON (obsługa modułów ES)
                const fileContent = (files[path] as any).default || files[path];

                if (!combinedMessages[locale]) {
                    combinedMessages[locale] = {};
                }

                // Głębokie lub proste scalanie obiektów JSON
                combinedMessages[locale] = {
                    ...combinedMessages[locale],
                    ...fileContent
                };
            }
        }
    };

    // Scalamy najpierw pliki główne, potem modułowe
    mergeFiles(mainLangFiles);
    mergeFiles(moduleLangFiles);

    return combinedMessages;
}

// 3. Inicjalizacja instancji i18n ze scalonymi wiadomościami
const i18n = createI18n({
    legacy: false, // Wymagane dla Composition API (<script setup>)
    locale: 'pl',  // Domyślny język aplikacji
    fallbackLocale: 'en',
    messages: loadAllMessages(),
});

createInertiaApp({
    resolve: (name: string) => {
        if (name.includes('::')) {
            const [module, page] = name.split('::');
            const modulePages = import.meta.glob<DefineComponent>('../../Modules/**/*.vue');
            
            return resolvePageComponent(
                `../../Modules/${module}/resources/js/Pages/${page}.vue`,
                modulePages
            );
        }
        
        const mainPages = import.meta.glob<DefineComponent>('./pages/**/*.vue');
        return resolvePageComponent(`./pages/${name}.vue`, mainPages);
    },
    setup({ el, App, props, plugin }) {
        createApp({ render: () => h(App, props) })
            .use(plugin)
            .use(i18n) // Rejestracja naszego dynamicznego i18n
            .mount(el);
    },
});
