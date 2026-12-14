// Tipos de autenticación alineados 1:1 con el contrato de MVP-5 (backend).

export type ModuleKey = 'menus' | 'qr_nfc' | 'wallet' | 'orders';

export type UserRole = 'admin' | 'operator';

export interface TenantModule {
  module_key: ModuleKey;
  is_active: boolean;
  limits: Record<string, number>;
}

export interface AuthUser {
  id: number;
  tenant_id: number;
  tenant_name: string;
  tenant_slug: string;
  tenant_status: string;
  role: UserRole;
  email: string | null;
  username: string | null;
  permissions: Record<string, string[]>;
  modules: TenantModule[];
}
