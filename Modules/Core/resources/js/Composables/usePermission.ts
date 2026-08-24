import { usePage } from '@inertiajs/vue3';
import { CustomPageProps } from '../Types';

export function usePermission() {
    const page = usePage<CustomPageProps>();

    const hasPermission = (permission: string): boolean => {
        const permissions: string[] = page.props.auth?.user?.permissions ?? [];
        return permissions.includes(permission);
    };

    const hasRole = (role: string): boolean => {
        const roles: string[] = page.props.auth?.user?.roles ?? [];
        return roles.includes(role);
    };

    const hasResourcePermission = (permission: keyof CustomPageProps['can']): boolean => {
        return page.props.can?.[permission] ?? false;
    };

    return { hasPermission, hasRole, hasResourcePermission };
}


export function useResourcePermission() {
    const page = usePage<CustomPageProps>();
    
    const hasResourcePermission = (permission: keyof CustomPageProps['can']): boolean => {
        return page.props.can?.[permission] ?? false;
    };

    return {
        hasResourcePermission,
    };
}