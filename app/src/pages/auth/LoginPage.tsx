import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuthStore, UserRole, getRoleName } from '@/store/auth';
import { Shield, User, Lock, AlertCircle, X, Trash2, UserPlus } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState<'list' | 'add'>('list');
  const [newUser, setNewUser] = useState({ username: '', password: '', role: 'employee' as UserRole });
  const [msg, setMsg] = useState('');
  
  const { login, register, users, deleteUser } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }

    try {
      const success = await login(username, password);
      if (success) {
        window.location.reload();
      } else {
        setError('用户名或密码错误');
      }
    } catch (err) {
      setError('登录失败，请重试');
    }
  };

  const handleAddUser = async () => {
    if (!newUser.username || !newUser.password) {
      setMsg('请填写用户名和密码');
      return;
    }
    const success = await register(newUser.username, newUser.password, newUser.role);
    if (success) {
      setMsg('添加成功');
      setNewUser({ username: '', password: '', role: 'employee' });
    } else {
      setMsg('用户名已存在');
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (name === 'admin') {
      setMsg('不能删除admin');
      return;
    }
    deleteUser(id);
    setMsg('已删除');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-2">
            <div className="p-3 bg-primary/10 rounded-full">
              <Shield className="h-10 w-10 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center font-bold">
            乔麦ERP系统
          </CardTitle>
          <CardDescription className="text-center">
            请登录您的账号
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="username">用户名</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  placeholder="输入用户名"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="输入密码"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" className="w-full">
              登录
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            需要账号请联系管理员
          </p>

          <div className="mt-4 pt-4 border-t text-center">
            <button
              type="button"
              onClick={() => {
                const code = prompt('请输入管理员密码：');
                if (code === 'qm2026') {
                  setShowAdmin(true);
                }
              }}
              className="text-xs text-muted-foreground hover:text-primary"
            >
              管理员入口
            </button>
          </div>
        </CardContent>
      </Card>

      {/* 管理员弹窗 */}
      {showAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-lg max-h-[80vh] overflow-auto">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>用户管理</CardTitle>
              <button onClick={() => setShowAdmin(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </CardHeader>
            <CardContent className="space-y-4">
              {msg && (
                <div className="p-2 bg-blue-50 text-blue-600 rounded text-sm">{msg}</div>
              )}
              
              <div className="flex gap-2 border-b pb-2">
                <button
                  onClick={() => setAdminTab('list')}
                  className={`px-3 py-1 text-sm rounded ${adminTab === 'list' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                >
                  用户列表
                </button>
                <button
                  onClick={() => setAdminTab('add')}
                  className={`px-3 py-1 text-sm rounded ${adminTab === 'add' ? 'bg-primary text-white' : 'text-muted-foreground'}`}
                >
                  添加用户
                </button>
              </div>

              {adminTab === 'list' ? (
                <div className="space-y-2">
                  {users.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 border rounded">
                      <div>
                        <div className="font-medium">{user.username}</div>
                        <div className="text-xs text-muted-foreground">
                          {getRoleName(user.role)} | {user.createdAt}
                        </div>
                      </div>
                      {user.username !== 'admin' && (
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(user.id, user.username)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label>用户名</Label>
                    <Input value={newUser.username} onChange={(e) => setNewUser({...newUser, username: e.target.value})} placeholder="输入用户名" />
                  </div>
                  <div>
                    <Label>密码</Label>
                    <Input type="password" value={newUser.password} onChange={(e) => setNewUser({...newUser, password: e.target.value})} placeholder="输入密码" />
                  </div>
                  <div>
                    <Label>角色</Label>
                    <select
                      value={newUser.role}
                      onChange={(e) => setNewUser({...newUser, role: e.target.value as UserRole})}
                      className="w-full h-10 px-3 border rounded-md bg-background"
                    >
                      <option value="employee">员工</option>
                      <option value="warehouse">仓库</option>
                      <option value="sales">销售</option>
                      <option value="finance">财务</option>
                      <option value="admin">管理员</option>
                    </select>
                  </div>
                  <Button onClick={handleAddUser} className="w-full">
                    <UserPlus className="h-4 w-4 mr-2" />
                    添加
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
