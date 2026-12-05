import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: pages render on each request. The app uses no ISR, revalidation or
// "use cache", so nothing needs storing (the read-only static-assets cache only logged errors).
// Add R2 here if that changes: https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({});
