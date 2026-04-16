import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'admin' | 'finance' | 'sales' | 'warehouse' | 'employee';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt: string;
}

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  users: User[];
  
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  getUsers: () => User[];
  deleteUser: (id: string) => void;
  updateUserRole: (id: string, role: UserRole) => void;
}

// 简单密码存储（实际项目用bcrypt）
const passwordStore: Record<string, string> = {
  'admin': 'admin123'
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      users: [
        { id: '1', username: 'admin', role: 'admin', createdAt: '2026-01-01' }
      ],

      login: async (username: string, password: string) => {
        const { users } = get();
        const user = users.find(u => u.username === username);
        
        if (!user) return false;
        if (passwordStore[username] !== password) return false;

        set({ currentUser: user, isAuthenticated: true });
        return true;
      },

      register: async (username: string, password: string, role: UserRole) => {
        const { users } = get();
        
        if (users.find(u => u.username === username)) return false;

        passwordStore[username] = password;
        
        const newUser: User = {
          id: Date.now().toString(),
          username,
          role,
          createdAt: new Date().toISOString().split('T')[0]
        };

        set({ users: [...users, newUser], currentUser: newUser, isAuthenticated: true });
        return true;
      },

      logout: () => {
        set({ currentUser: null, isAuthenticated: false });
      },

      getUsers: () => get().users,

      deleteUser: (id: string) => {
        const { users, currentUser } = get();
        const user = users.find(u => u.id === id);
        if (user) {
          delete passwordStore[user.username];
        }
        set({ users: users.filter(u => u.id !== id) });
        if (currentUser?.id === id) {
          set({ currentUser: null, isAuthenticated: false });
        }
      },

      updateUserRole: (id: string, role: UserRole) => {
        const { users, currentUser } = get();
        set({
          users: users.map(u => u.id === id ? { ...u, role } : u),
          currentUser: currentUser?.id === id ? { ...currentUser, role } : currentUser
        });
      }
    }),
    {
      name: 'erp-auth',
      partialize: (state) => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        users: state.users
      })
    }
  )
);

// 权限配置
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: ['*'], // 全部权限
  finance: [
    'financeStats_*',
    'salesFinance_*',
    'materialFinance_*',
    'supplier_*',
    'summary_*',
    'business_*',
  ],
  sales: [
    'sales_*',
    'customer_*',
    'salesFinance_*',
    'summary_*',
  ],
  warehouse: [
    'warehouse_*',
    'workshop_*',
    'sweater_*',
    'material_*',
    'materialStats_*',
    'summary_*',
  ],
  employee: [
    'workshop_*',
    'sweater_*',
  ]
};

// 检查权限
export function hasPermission(role: UserRole, module: string): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  if (permissions.includes('*')) return true;
  return permissions.some(p => {
    if (p.endsWith('_*')) {
      return module.startsWith(p.slice(0, -1));
    }
    return p === module;
  });
}

// 获取角色名称
export function getRoleName(role: UserRole): string {
  const names: Record<UserRole, string> = {
    admin: '管理员',
    finance: '财务',
    sales: '销售',
    warehouse: '仓库',
    employee: '员工'
  };
  return names[role];
}
