import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '库存走势',
  tableName: 'inv_stats_trend',
  columns: [
    { key: 'month', label: '月份', sortable: false },
    { key: 'warehouse', label: '仓库', sortable: false },
    { key: 'totalIn', label: '入库总量', sortable: false },
    { key: 'totalOut', label: '出库总量', sortable: false },
    { key: 'totalScrap', label: '报废总量', sortable: false },
    { key: 'netChange', label: '净变化', sortable: false },
    { key: 'avgStock', label: '平均库存', sortable: false },
    { key: 'turnoverRate', label: '周转率(%)', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'month', label: '月份',
    },
    { key: 'warehouse', label: '仓库',
    },
    { key: 'totalIn', label: '入库总量',
    type: 'number',
    },
    { key: 'totalOut', label: '出库总量',
    type: 'number',
    },
    { key: 'totalScrap', label: '报废总量',
    type: 'number',
    },
    { key: 'netChange', label: '净变化',
    type: 'number',
    },
    { key: 'avgStock', label: '平均库存',
    type: 'number',
    },
    { key: 'turnoverRate', label: '周转率(%)',
    type: 'number',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
  showExport: false,
  defaultSortKey: "month",
};

export default function Page() {
  return <CrudPage config={config} />;
}