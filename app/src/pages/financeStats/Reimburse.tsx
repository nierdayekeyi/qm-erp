import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '报销单统计',
  tableName: 'finst_reimburse',
  columns: [
    { key: 'empName', label: '员工', sortable: false },
    { key: 'dept', label: '部门', sortable: false },
    { key: 'totalAmt', label: '报销总额', sortable: false },
    { key: 'approved', label: '已批金额', sortable: false },
    { key: 'submitDate', label: '提交日期', sortable: false },
  ],
  formFields: [
    { key: 'empName', label: '员工',
    },
    { key: 'dept', label: '部门',
    },
    { key: 'totalAmt', label: '报销总额',
    type: 'money',
    },
    { key: 'approved', label: '已批金额',
    type: 'money',
    },
    { key: 'submitDate', label: '提交日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}