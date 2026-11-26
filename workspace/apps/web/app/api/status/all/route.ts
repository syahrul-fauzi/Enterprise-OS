import { NextResponse } from 'next/server';
import { ExecutionStatusRepository } from '@repo/core-runtime/execution-status.js';

export async function GET() {
  try {
    const statuses = await ExecutionStatusRepository.getAllStatus();
    return NextResponse.json({ statuses });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}