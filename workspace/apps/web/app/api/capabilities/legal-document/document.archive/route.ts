import { NextRequest, NextResponse } from "next/server";
import { documentCommands } from "@repo/legal-document";

export async function POST(request: NextRequest) {
  try {
    const input = await request.json();
    const result = await documentCommands["document.archive"].execute(input);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}