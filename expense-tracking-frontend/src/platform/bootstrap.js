/**
 * Register feature repositories on the platform container.
 * Called once at app boot (from config/api.js shim).
 */

import { getContainer } from "./container";
import { registerExpenseRepository } from "../features/expenses/adapters";
import { registerBillRepository } from "../features/bills/adapters";
import { createHttpJobAdapter } from "./jobs/adapters/httpJobAdapter";

let bootstrapped = false;

export const bootstrapPlatform = () => {
  if (bootstrapped) {
    return getContainer();
  }
  const container = getContainer();
  registerExpenseRepository(container);
  registerBillRepository(container);

  // Register standard job API
  const jobRepository = createHttpJobAdapter({ httpPort: container.http });
  container.registerRepository("job", jobRepository);

  bootstrapped = true;
  return container;
};

export const resetBootstrap = () => {
  bootstrapped = false;
};
