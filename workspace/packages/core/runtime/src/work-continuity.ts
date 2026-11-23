import { recordRuntimeInvocation } from "./invocation-evidence.js";
import { getNow } from "@repo/core-kernel/time/time.provider.js";
import { writeFile, readFile, mkdir, unlink } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const HANDOFF_STORE_DIR = join(process.cwd(), ".eos-state", "runtime", "handoffs");

async function ensureStoreDir() {
  if (!existsSync(HANDOFF_STORE_DIR)) {
    await mkdir(HANDOFF_STORE_DIR, { recursive: true });
  }
}

function getHandoffPath(workId: string): string {
  return join(HANDOFF_STORE_DIR, `${workId}.json`);
}

export interface WorkHandoffEnvelope {
  work_id: string;
  source_actor_id: string;
  target_actor_id: string;
  payload?: any;
  handed_off_at?: string;
}

export async function handoff_work(envelope: WorkHandoffEnvelope): Promise<boolean> {
  console.log(`[core-runtime/work-continuity] 🔄 Handoff work ${envelope.work_id} dari ${envelope.source_actor_id} ke ${envelope.target_actor_id}`);
  
  if (!envelope.work_id || !envelope.source_actor_id || !envelope.target_actor_id) {
    console.error(`[core-runtime/work-continuity] ❌ Invalid handoff envelope: missing required fields`);
    return false;
  }
  
  await ensureStoreDir();
  
  const enrichedEnvelope = {
    ...envelope,
    handed_off_at: getNow().toISOString()
  };
  
  await writeFile(getHandoffPath(envelope.work_id), JSON.stringify(enrichedEnvelope, null, 2), 'utf8');
  
  try {
    await recordRuntimeInvocation({
      capabilityId: "work-continuity",
      operationId: "handoff",
      sourceRef: "core-runtime/work-continuity",
      success: true,
      input: envelope as unknown as Record<string, unknown>,
      result: { workId: envelope.work_id, sourceActorId: envelope.source_actor_id, targetActorId: envelope.target_actor_id }
    });
  }
  catch (err) {
    console.warn(`[core-runtime/work-continuity] ⚠️ Could not record invocation evidence: ${err}`);
  }
  
  return true;
}

export async function receive_work(workId: string, sourceActorId: string): Promise<WorkHandoffEnvelope | null> {
  console.log(`[core-runtime/work-continuity] 📥 Attempting to receive work ${workId} from ${sourceActorId}`);
  
  await ensureStoreDir();
  
  const path = getHandoffPath(workId);
  if (!existsSync(path)) {
    console.warn(`[core-runtime/work-continuity] ⚠️ No handoff envelope found for work ${workId}`);
    return null;
  }
  
  const envelope = JSON.parse(await readFile(path, 'utf8')) as WorkHandoffEnvelope;
  
  if (envelope.source_actor_id !== sourceActorId) {
    console.error(`[core-runtime/work-continuity] ❌ Source actor mismatch: expected ${envelope.source_actor_id}, got ${sourceActorId}`);
    return null;
  }
  
  console.log(`[core-runtime/work-continuity] ✅ Work ${workId} received successfully from ${sourceActorId}`);
  return envelope;
}

export async function list_handoffs(): Promise<WorkHandoffEnvelope[]> {
  await ensureStoreDir();
  
  const { readdir } = await import("node:fs/promises");
  const files = await readdir(HANDOFF_STORE_DIR);
  
  const envelopes: WorkHandoffEnvelope[] = [];
  for (const file of files) {
    if (file.endsWith('.json')) {
      const content = await readFile(join(HANDOFF_STORE_DIR, file), 'utf8');
      envelopes.push(JSON.parse(content) as WorkHandoffEnvelope);
    }
  }
  
  return envelopes;
}

export async function clear_handoff(workId: string): Promise<boolean> {
  const path = getHandoffPath(workId);
  if (existsSync(path)) {
    await unlink(path);
    return true;
  }
  return false;
}

export async function continue_work(workId: string): Promise<boolean> {
  console.log(`[core-runtime/work-continuity] ▶️ Continuing work ${workId}`);
  
  const path = getHandoffPath(workId);
  if (!existsSync(path)) {
    console.error(`[core-runtime/work-continuity] ❌ Cannot continue work ${workId}: no handoff envelope found`);
    return false;
  }
  
  console.log(`[core-runtime/work-continuity] ✅ Work ${workId} continuation authorized, resuming execution`);
  return true;
}