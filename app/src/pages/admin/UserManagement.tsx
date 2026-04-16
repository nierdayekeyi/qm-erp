import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore, UserRole, getRoleName } from '@/store/auth';
import { ArrowLeft, UserPlus, Trash2 } from 'lucide-react';

export default function UserManagement() {
  const { users, register, deleteUser, currentUser } = useAuthStore();
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('employee');
  const [msg, setMsg] = useState('');

  const handleAdd = async () => {
    if (!newUsername || !newPassword) {
      setMsg('请填写用户名和密码');
      return;
    }
    const success = await register(newUsername, newPassword, newRole);
    if (success) {
      setMsg('添加成功');
      setNewUsername('');
      setNewPassword('');
    } else {
      setMsg('用户名已存在');
    }
  };

  const handleDelete = (id: string, username: string) => {
    if (username === 'admin') {
      setMsg('不能删除admin');
      return;
    }
    deleteUser(id);
    setMsg('已删除');
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => window.location.href = '/'}>
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <CardTitle>用户管理</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {msg && (
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg text-sm">{msg}</div>
            )}

            {/* 添加用户 */}
            <div className="space-y-4 p-4 border rounded-lg">
              <h3 className="font-medium flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                添加新用户
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>用户名</Label>
                  <Input
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="输入用户名"
                  />
                </div>
                <div>
                  <Label>密码</Label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="输入密码"
                  />
                </div>
                <div>
                  <Label>角色</Label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full h-10 px-3 border rounded-md bg-background"
                  >
                    <option value="employee">员工</option>
                    <option value="warehouse">仓库</option>
                    <option value="sales">销售</option>
                    <option value="finance">财务</option>
                    <option value="admin">管理员</option>
                  </select>
                </div>
              </div>
              <Button onClick={handleAdd} className="w-full">
                添加
              </Button>
            </div>

            {/* 用户列表 */}
            <div className="space-y-4">
              <h3 className="font-medium">用户列表</h3>
              <div className="border rounded-lg divide-y">
                {users.map((user) => (
                  <div key={user.id} className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-medium">{user.username}</div>
                      <div className="text-sm text-muted-foreground">
                        角色: {getRoleName(user.role)} | 创建: {user.createdAt}
                      </div>
                    </div>
                    {user.username !== 'admin' && (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(user.id, user.username)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
