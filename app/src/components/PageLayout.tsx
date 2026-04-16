// 通用页面组件：提供搜索栏、新建按钮、数据表格的基础布局
import { useState, ReactNode } from 'react';
import { Search, Plus, Download } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Empty, EmptyTitle, EmptyDescription } from '@/components/ui/empty';

interface PageContainerProps {
  title: string;
  children: ReactNode;
  extra?: ReactNode;
}

export function PageContainer({ title, children, extra }: PageContainerProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        {extra}
      </div>
      {children}
    </div>
  );
}

interface ToolbarProps {
  searchTerm: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  onAdd?: () => void;
  addLabel?: string;
  onExport?: () => void;
  filters?: ReactNode;
}

export function Toolbar({
  searchTerm, onSearchChange, searchPlaceholder = '搜索...',
  onAdd, addLabel = '新建', onExport, filters,
}: ToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
        {filters}
      </div>
      <div className="flex items-center gap-2">
        {onExport && (
          <Button variant="outline" className="gap-2" onClick={onExport}>
            <Download className="w-4 h-4" />
            导出
          </Button>
        )}
        {onAdd && (
          <Button className="gap-2" onClick={onAdd}>
            <Plus className="w-4 h-4" />
            {addLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

interface DataCardProps {
  children: ReactNode;
}

export function DataCard({ children }: DataCardProps) {
  return (
    <Card>
      <CardContent className="p-0">
        {children}
      </CardContent>
    </Card>
  );
}

interface EmptyStateProps {
  message?: string;
}

export function EmptyState({ message = '暂无数据' }: EmptyStateProps) {
  return (
    <Empty>
      <EmptyTitle>{message}</EmptyTitle>
      <EmptyDescription>点击「新建」添加第一条记录</EmptyDescription>
    </Empty>
  );
}

// 通用弹窗表单页面组件
interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  maxWidth?: string;
}

export function FormDialog({ open, onOpenChange, title, children, maxWidth = 'max-w-2xl' }: FormDialogProps) {
  // 使用 Dialog 组件的简化封装
  return null; // 由各页面直接使用 Dialog 组件
}

// 生成唯一 ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// 格式化日期
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN');
}

// 格式化金额
export function formatMoney(amount: number): string {
  return `¥${amount.toFixed(2)}`;
}
