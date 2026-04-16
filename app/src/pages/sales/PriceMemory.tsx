import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '服装销售_价格记忆',
  tableName: '服装销售_价格记忆',
  columns: [
    { key: '单位名称', label: '单位名称', sortable: false },
    { key: '款号', label: '款号', sortable: false },
    { key: '颜色', label: '颜色', sortable: false },
    { key: '价格', label: '价格', sortable: false },
  ],
  formFields: [
    { key: '单位名称', label: '单位名称',
    },
    { key: '款号', label: '款号',
    },
    { key: '颜色', label: '颜色',
    },
    { key: '价格', label: '价格',
    type: 'number',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}