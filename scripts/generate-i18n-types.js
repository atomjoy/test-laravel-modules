// scripts/generate-i18n-types.js

// 1. Install: npm install -D glob
// 2. Add in package.json:
// "scripts": {
//     "dev": "node scripts/generate-i18n-types.js && vite",
//     "build": "node scripts/generate-i18n-types.js && vite build",
//     "i18n:types": "node scripts/generate-i18n-types.js"
// }
// 3. Run npm run dev
// 4. See file: resources/js/i18n.d.ts

import fs from 'fs';
import path from 'path';
import { globSync } from 'glob';

function generateTypes() {
    // Struktura, która odwzoruje plik języka domyślnego (np. pl)
    const baseStructure = {};

    // 1. Odczytaj pliki z głównej aplikacji (np. resources/js/lang/pl.json)
    const mainFiles = globSync('resources/js/lang/pl.json');
    mainFiles.forEach(filePath => {
        try {
            const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            Object.assign(baseStructure, content);
        } catch (e) {
            console.error(`Błąd parsowania głównego pliku: ${filePath}`, e);
        }
    });

    // 2. Odczytaj pliki z modułów (np. Modules/Blog/resources/assets/lang/pl.json)
    const moduleFiles = globSync('Modules/**/resources/assets/lang/pl.json');
    moduleFiles.forEach(filePath => {
        // Wyciągamy nazwę modułu ze ścieżki za pomocą regexa
        const match = filePath.match(/Modules\/([^/]+)\//);
        if (match) {
            const moduleName = match[1];
            try {
                const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                if (!baseStructure[moduleName]) {
                    baseStructure[moduleName] = {};
                }
                // Pakujemy treść JSONa pod klucz z nazwą modułu
                Object.assign(baseStructure[moduleName], content);
            } catch (e) {
                console.error(`Błąd parsowania pliku modułu: ${filePath}`, e);
            }
        }
    });

    // 3. Generowanie zawartości pliku d.ts
    // Zamieniamy obiekt JS na czytelny dla TypeScriptu typ generyczny
    const jsonString = JSON.stringify(baseStructure, null, 4);
    
    const dtsContent = `// Ten plik jest generowany automatycznie. Nie edytuj go ręcznie.
import 'vue-i18n';

declare module 'vue-i18n' {
    export interface DefineLocaleMessage ${jsonString}
}
`;

    // Zapisz plik typów w katalogu resources/js
    const outputPath = path.resolve('resources/js/i18n.d.ts');
    fs.writeFileSync(outputPath, dtsContent, 'utf8');
    console.log('✅ [i18n Types] Pomyślnie wygenerowano plik typów w resources/js/i18n.d.ts');
}

generateTypes();
