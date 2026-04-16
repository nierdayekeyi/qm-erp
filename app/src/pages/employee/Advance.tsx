import CrudPage, { CrudConfig } from '@/components/CrudPage';

const config: CrudConfig = {
  title: '员工预支',
  tableName: '员工预支',
  columns: [
    { key: '姓名', label: '姓名', sortable: false },
    { key: '工号', label: '工号', sortable: false },
    { key: '应付金额', label: '应付金额', sortable: false },
    { key: '累计金额', label: '累计金额', sortable: false },
    { key: '剩余金额', label: '剩余金额', sortable: false },
    { key: '本次金额', label: '本次金额', sortable: false },
  ],
  formFields: [
    { key: '姓名', label: '姓名',
    },
    { key: '工号', label: '工号',
    },
    { key: '应付金额', label: '应付金额',
    },
    { key: '累计金额', label: '累计金额',
    },
    { key: '剩余金额', label: '剩余金额',
    },
    { key: '本次金额', label: '本次金额',
    },
  ],
};

export default function Page() {
  return <CrudPage config={config} />;
}