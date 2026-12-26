import { type JobList, schedule } from '@orbel/framework/jobs';

import type { DeleteCancelledOrders } from '../application/delete-cancelled-orders.ts';
import { deleteCancelledJob } from './delete-cancelled.job.ts';

/** The use cases that the jobs of the orders call. */
export interface OrderJobUseCases {
  readonly deleteCancelled: DeleteCancelledOrders;
}

/** The jobs of the orders, for the module to declare: `npx orbel jobs work` runs them. */
export function orderJobs({ deleteCancelled }: OrderJobUseCases): JobList {
  return [
    deleteCancelledJob.handle(({ scheduled_at: time }) => deleteCancelled.run(time)),
    schedule(deleteCancelledJob, '0 3 * * *', { timeZone: 'Europe/Paris' }),
  ];
}
