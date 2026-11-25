// @ts-nocheck
import { getEvidenceRepositoryInMemory } from "./evidence-inmemory.repository.js";
import { getEvidenceRepositoryPostgres } from "../../../evidence-registry/implementation/repository/evidence-postgres.repository.js";

let _evidenceRepositoryLazyInstance: any = null;

export async function getEvidenceRepositoryLazy() {
  if (!_evidenceRepositoryLazyInstance) {
    const isTestEnvironment = process.env.NODE_ENV === "test" || process.env.VITEST;
    if (isTestEnvironment) {
      _evidenceRepositoryLazyInstance = getEvidenceRepositoryInMemory();
    } else {
      _evidenceRepositoryLazyInstance = getEvidenceRepositoryPostgres();
    }
  }
  return _evidenceRepositoryLazyInstance;
}