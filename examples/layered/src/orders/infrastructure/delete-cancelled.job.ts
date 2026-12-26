import { job, ScheduledRun } from '@orbel/framework/jobs';

/** Deletes the cancelled orders that are no longer kept. Its payload is the time planned. */
export const deleteCancelledJob = job('orders.delete_cancelled', ScheduledRun);
