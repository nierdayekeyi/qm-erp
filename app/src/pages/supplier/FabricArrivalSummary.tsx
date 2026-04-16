import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料到货汇总',
  tableName: 'sup_fabric_arrival_summary',
  columns: [
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'totalArrived', label: '到货总量', sortable: false },
    { key: 'qualified', label: '合格数量', sortable: false },
    { key: 'rejected', label: '拒收数量', sortable: false },
  ],
  formFields: [
    { key: 'supplier', label: '供应商',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'totalArrived', label: '到货总量',
    type: 'number',
    },
    { key: 'qualified', label: '合格数量',
    type: 'number',
    },
    { key: 'rejected', label: '拒收数量',
    type: 'number',
    },
  ],
  showExport: false,
};

export default function Page() {
  return <CrudPage config={config} />;
}