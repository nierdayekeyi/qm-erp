import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '车工计件统计表',
  tableName: 'emp_sewing_stats',
  columns: [
    { key: 'empName', label: '员工姓名', sortable: false },
    { key: 'group', label: '组别', sortable: false },
    { key: 'kuanhao', label: '款号', sortable: false },
    { key: 'pieceCount', label: '计件数量', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'amount', label: '金额', sortable: false },
    { key: 'workDate', label: '工作日期', sortable: false },
  ],
  formFields: [
    { key: 'empName', label: '员工姓名',
    },
    { key: 'group', label: '组别',
    },
    { key: 'kuanhao', label: '款号',
    },
    { key: 'pieceCount', label: '计件数量',
    type: 'number',
    },
    { key: 'unitPrice', label: '单价',
    type: 'money',
    },
    { key: 'amount', label: '金额',
    type: 'money',
    },
    { key: 'workDate', label: '工作日期',
    type: 'date',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}