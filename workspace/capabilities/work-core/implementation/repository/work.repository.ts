import { WorkRepositoryInMemory } from "./work-inmemory.repository.ts";
import { getWorkRepositoryPostgres } from "./work-postgres.repository.ts";

let _workRepositoryLazyInstance: any = null;

export async function getWorkRepositoryLazy() {
  if (!_workRepositoryLazyInstance) {
    const isTestEnvironment = process.env.NODE_ENV === "test" || process.env.VITEST;
    if (isTestEnvironment) {
      _workRepositoryLazyInstance = WorkRepositoryInMemory;
    } else {
      _workRepositoryLazyInstance = await getWorkRepositoryPostgres();
    }
  }
  return _workRepositoryLazyInstance;
}