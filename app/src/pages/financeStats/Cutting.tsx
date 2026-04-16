import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '裁剪记录汇总-财务',
  tableName: 'finst_cutting',
  columns: [
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'm48', label: '170/48', sortable: false },
    { key: 'm50', label: '175/50', sortable: false },
    { key: 'm52', label: '180/52', sortable: false },
    { key: 'm54', label: '185/54', sortable: false },
    { key: 'm56', label: '190/56', sortable: false },
    { key: 'm58', label: '195/58', sortable: false },
    { key: 'totalCut', label: '裁剪总量', sortable: false },
    { key: 'totalCost', label: '裁剪费用', sortable: false },
  ],
  formFields: [
    { key: 'kuanhao', label: '款号',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'm48', label: '170/48',
    type: 'number',
    },
    { key: 'm50', label: '175/50',
    type: 'number',
    },
    { key: 'm52', label: '180/52',
    type: 'number',
    },
    { key: 'm54', label: '185/54',
    type: 'number',
    },
    { key: 'm56', label: '190/56',
    type: 'number',
    },
    { key: 'm58', label: '195/58',
    type: 'number',
    },
    { key: 'totalCut', label: '裁剪总量',
    type: 'number',
    },
    { key: 'totalCost', label: '裁剪费用',
    type: 'money',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}