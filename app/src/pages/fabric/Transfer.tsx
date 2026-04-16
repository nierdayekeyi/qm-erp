import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '面料调拨',
  tableName: 'fabric_transfer',
  columns: [
    { key: 'transferNo', label: '调拨单号', sortable: false },
    { key: 'transferDate', label: '调拨日期', sortable: false },
    { key: 'fabricNo', label: '面料编号', sortable: false },
    { key: 'fabricName', label: '面料名称', sortable: false },
    { key: 'color', label: '颜色', sortable: false },
    { key: 'quantity', label: '调拨数量', sortable: false },
    { key: 'unit', label: '单位', sortable: false },
    { key: 'fromLocation', label: '调出位置', sortable: false },
    { key: 'toLocation', label: '调入位置', sortable: false },
    { key: 'operator', label: '经办人', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'transferNo', label: '调拨单号',
    required: true,
    },
    { key: 'transferDate', label: '调拨日期',
    type: 'date',
    },
    { key: 'fabricNo', label: '面料编号',
    },
    { key: 'fabricName', label: '面料名称',
    },
    { key: 'color', label: '颜色',
    },
    { key: 'quantity', label: '调拨数量',
    type: 'number',
    },
    { key: 'unit', label: '单位',
    },
    { key: 'fromLocation', label: '调出位置',
    },
    { key: 'toLocation', label: '调入位置',
    },
    { key: 'operator', label: '经办人',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
  defaultSortKey: "transferDate",
};

export default function Page() {
  return <CrudPage config={config} />;
}