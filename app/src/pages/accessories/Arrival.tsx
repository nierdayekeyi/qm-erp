import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '辅料到货',
  tableName: 'acc_arrival',
  columns: [
    { key: 'arrivalNo', label: '到货单号', sortable: false },
    { key: 'arrivalDate', label: '到货日期', sortable: false },
    { key: 'accNo', label: '辅料编号', sortable: false },
    { key: 'accName', label: '辅料名称', sortable: false },
    { key: 'spec', label: '规格', sortable: false },
    { key: 'quantity', label: '到货数量', sortable: false },
    { key: 'supplier', label: '供应商', sortable: false },
    { key: 'qualityStatus', label: '质量状况', sortable: false },
    { key: 'inspector', label: '验收人', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'arrivalNo', label: '到货单号',
    required: true,
    },
    { key: 'arrivalDate', label: '到货日期',
    type: 'date',
    },
    { key: 'accNo', label: '辅料编号',
    },
    { key: 'accName', label: '辅料名称',
    },
    { key: 'spec', label: '规格',
    },
    { key: 'quantity', label: '到货数量',
    type: 'number',
    },
    { key: 'supplier', label: '供应商',
    },
    { key: 'qualityStatus', label: '质量状况',
    type: 'select',
    },
    { key: 'inspector', label: '验收人',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
  defaultSortKey: "arrivalDate",
};

export default function Page() {
  return <CrudPage config={config} />;
}