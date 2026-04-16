import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '品牌管理',
  tableName: '品牌管理',
  columns: [
    { key: '品牌代码', label: '品牌代码', sortable: false },
    { key: '品牌', label: '品牌', sortable: false },
  ],
  formFields: [
    { key: '品牌代码', label: '品牌代码',
    required: true,
    },
    { key: '品牌', label: '品牌',
    required: true,
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}