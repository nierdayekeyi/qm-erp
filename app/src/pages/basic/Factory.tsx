import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '加工厂管理',
  tableName: '加工厂管理',
  columns: [
    { key: '加工厂', label: '加工厂', sortable: false },
    { key: '加工厂编号', label: '加工厂编号', sortable: false },
  ],
  formFields: [
    { key: '加工厂', label: '加工厂',
    required: true,
    },
    { key: '加工厂编号', label: '加工厂编号',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}