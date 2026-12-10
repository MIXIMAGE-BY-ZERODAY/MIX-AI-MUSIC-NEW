import { handleApiRequest } from '../../services/apiHandler';

export default async (request: Request): Promise<Response> => handleApiRequest(request);

export const config = {
  path: '/api/*',
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: 'ip',
    windowSize: 60,
    windowLimit: 20,
  },
};