import { notFound } from 'next/navigation';

/**
 * Public /admin route is intentionally disabled and returns 404.
 * The TravelJob Operations Back-Office is only accessible via the unindexed secret link:
 * /ops-console-tj9x8k
 */
export default function DisabledPublicAdminRoute() {
  notFound();
}
