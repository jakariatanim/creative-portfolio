import { createCollectionHandlers } from "@/lib/admin-crud";

export const { GET, POST } = createCollectionHandlers("process-steps");
