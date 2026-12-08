import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// No ISR, image optimisation or bindings are used, so the defaults are enough.
export default defineCloudflareConfig({});
