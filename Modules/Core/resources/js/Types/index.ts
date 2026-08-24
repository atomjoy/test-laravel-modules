import { PageProps } from '@inertiajs/core';

export interface AuthUser {
    id: number;
    name: string;
    roles: string[];
    permissions: string[];
}

export interface FlashMessages {
    success: string | null;
    error: string | null;
    warning: string | null;
}

export interface CustomPageProps extends PageProps {
    auth: {
        user: AuthUser | null;
    };
    flash: FlashMessages;    
    resources: [] | null;
    resource: {
        id: number;
        title: string;
        content: string;
    };
    can: {
        update: boolean;
        delete: boolean;
    };
    [key: string]: any;
}