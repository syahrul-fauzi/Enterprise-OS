import { NextResponse } from "next/server";
import {
  capabilityRegistry,
  WORKSPACE_SESSION_COOKIE,
  decodeWorkspaceSession,
} from "@repo/core-kernel";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  segment: { params: Promise<{ cap: string; commandName: string }> },
) {
  const params = await segment.params;
  const capability = params.cap;
  const commandName = params.commandName;

  if (!capability || !commandName) {
    return NextResponse.json(
      {
        ok: false,
        error: "Missing capability or commandName parameter",
        requested: { capability, commandName },
      },
      { status: 400 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    body = {};
  }

  const cookie = request.headers.get("Cookie");
  const sessionCookie = cookie?.split(";").find(c => c.trim().startsWith(`${WORKSPACE_SESSION_COOKIE}=`));

  let session: { sessionId: string; tenantId: string; workspaceId: string; actorId: string } | null = null;

  if (sessionCookie) {
    try {
      const decoded = decodeWorkspaceSession(sessionCookie.split("=")[1]);
      if (decoded && decoded.sessionId && decoded.tenantId && decoded.workspaceId && decoded.actorId) {
        session = {
          sessionId: String(decoded.sessionId),
          tenantId: String(decoded.tenantId),
          workspaceId: String(decoded.workspaceId),
          actorId: String(decoded.actorId),
        };
      }
    } catch {
    }
  }

  if (!session && process.env.NODE_ENV === "test") {
    const sId = body.sessionId;
    const tId = body.tenantId ?? body.tenant_id;
    const wId = body.workspaceId ?? body.workspace_id;
    const aId = body.actorId ?? body.user_id;
    if (typeof sId === "string" && typeof tId === "string" && typeof wId === "string" && typeof aId === "string"
        && sId.length > 0 && tId.length > 0 && wId.length > 0 && aId.length > 0) {
      console.warn("[API Route] Test environment explicit identity injection detected - only allowed in NODE_ENV=test");
      session = { sessionId: sId, tenantId: tId, workspaceId: wId, actorId: aId };
    }
  }

  if (!session) {
    return NextResponse.json(
      {
        error: "Unauthorized — provide either eos-workspace-session cookie, OR explicit sessionId+tenantId+workspaceId+actorId in JSON body",
      },
      { status: 401 },
    );
  }

  try {
    const inputBody = { ...body };
    delete inputBody.sessionId;
    delete inputBody.tenantId;
    delete inputBody.workspaceId;
    delete inputBody.actorId;

    const executionContext = {
      sessionId: session.sessionId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      actorId: session.actorId,
    };

    const result = await capabilityRegistry.execute(capability, commandName, inputBody, executionContext);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}