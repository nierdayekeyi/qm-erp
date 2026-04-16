import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '计件工资表',
  tableName: 'emp_piecework',
  columns: [
    { key: 'empName', label: '员工姓名', sortable: false },
    { key: 'group', label: '组别', sortable: false },
    { key: 'workType', label: '工种', sortable: false },
    { key: 'pieceCount', label: '计件数量', sortable: false },
    { key: 'unitPrice', label: '单价', sortable: false },
    { key: 'totalWage', label: '工资合计', sortable: false },
    { key: 'submitDate', label: '提交日期', sortable: false },
  ],
  formFields: [
    { key: 'empName', label: '员工姓名',
    },
    { key: 'group', label: '组别',
    },
    { key: 'workType', label: '工种',
    },
    { key: 'pieceCount', label: '计件数量',
    type: 'number',
    },
    { key: 'unitPrice', label: '单价',
    type: 'money',
    },
    { key: 'totalWage', label: '工资合计',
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