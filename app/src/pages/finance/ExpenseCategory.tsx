import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '费用二级科目',
  tableName: 'fin_expense_category',
  columns: [
    { key: 'category', label: '一级科目', sortable: false },
    { key: 'subCategory', label: '二级科目', sortable: false },
    { key: 'budgetAmount', label: '预算金额', sortable: false },
    { key: 'remark', label: '备注', sortable: false },
  ],
  formFields: [
    { key: 'category', label: '一级科目',
    required: true,
    },
    { key: 'subCategory', label: '二级科目',
    required: true,
    },
    { key: 'budgetAmount', label: '预算金额',
    type: 'money',
    },
    { key: 'remark', label: '备注',
    type: 'textarea',
    },
  ],
  defaultSortKey: "category",
};

export default function Page() {
  return <CrudPage config={config} />;
}