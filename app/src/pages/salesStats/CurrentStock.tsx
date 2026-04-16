import AggregatePage, { STAT_CONFIGS } from '@/components/AggregatePage';

export default function Page() {
  return <AggregatePage config={STAT_CONFIGS['现有库存']} />;
}
