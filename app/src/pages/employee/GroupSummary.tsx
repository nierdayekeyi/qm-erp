import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '组别汇总表',
  tableName: 'emp_group_summary',
  columns: [
    { key: 'group', label: '组别', sortable: false },
    { key: 'empCount', label: '人数', sortable: false },
    { key: 'totalPiece', label: '总计件量', sortable: false },
    { key: 'avgWage', label: '平均工资', sortable: false },
    { key: 'totalWage', label: '工资总额', sortable: false },
  ],
  formFields: [
    { key: 'group', label: '组别',
    },
    { key: 'empCount', label: '人数',
    type: 'number',
    },
    { key: 'totalPiece', label: '总计件量',
    type: 'number',
    },
    { key: 'avgWage', label: '平均工资',
    type: 'money',
    },
    { key: 'totalWage', label: '工资总额',
    type: 'money',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}