import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '调账单统计',
  tableName: 'finst_adjustment',
  columns: [
    { key: 'relatedUnit', label: '关联单位', sortable: false },
    { key: 'adjustType', label: '调账类型', sortable: false },
    { key: 'totalAdjust', label: '调账总额', sortable: false },
    { key: 'count', label: '调账笔数', sortable: false },
    { key: 'reportDate', label: '日期', sortable: false },
  ],
  formFields: [
    { key: 'relatedUnit', label: '关联单位',
    },
    { key: 'adjustType', label: '调账类型',
    },
    { key: 'totalAdjust', label: '调账总额',
    type: 'money',
    },
    { key: 'count', label: '调账笔数',
    type: 'number',
    },
    { key: 'reportDate', label: '日期',
    type: 'date',
    },
  ],
  showExport: false,
  defaultSortKey: "relatedUnit",
};

export default function Page() {
  return <CrudPage config={config} />;
}