import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '最后发货时间',
  tableName: '最后发货时间',
  columns: [
    { key: '客户名称', label: '客户名称', sortable: false },
    { key: '补单时间', label: '补单时间', sortable: false },
    { key: '城市', label: '城市', sortable: false },
    { key: '结账时间', label: '结账时间', sortable: false },
    { key: '已结账', label: '已结账', sortable: false },
    { key: '未结账', label: '未结账', sortable: false },
  ],
  formFields: [
    { key: '客户名称', label: '客户名称',
    },
    { key: '补单时间', label: '补单时间',
    type: 'date',
    },
    { key: '城市', label: '城市',
    },
    { key: '结账时间', label: '结账时间',
    type: 'date',
    },
    { key: '已结账', label: '已结账',
    },
    { key: '未结账', label: '未结账',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}