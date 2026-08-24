import { PageProps } from '@inertiajs/core';

// Globalne rozszerzenie typów Inertii

declare module '@inertiajs/core' {
    interface PageProps {
        auth: {
            user: {
                id: number;
                name: string;
                roles: string[];
                permissions: string[];
            } | null;
        };
        flash: {
            success: string | null;
            error: string | null;
            warning: string | null;
        };
    }
}
