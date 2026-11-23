import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

const WORKSPACE_SESSION_COOKIE = "eos-workspace-session";

import {
  demandIntakeCommands,
  providerOnboardingCommands,
  offerCatalogCommands,
  commercialPipelineCommands,
  growthDashboardCommands,
  CustomerViewProjection,
  ProviderViewProjection,
  OperatorViewProjection,
  GrowthViewProjection,
} from "@capabilities/commerce-product/index.commands.js";

const allCommands = {
  ...demandIntakeCommands,
  ...providerOnboardingCommands,
  ...offerCatalogCommands,
  ...commercialPipelineCommands,
  ...growthDashboardCommands,
};

export const runtime = "nodejs";

export async function POST(
  request: Request,
  segment: { params: Promise<{ commandName: string }> },
) {
  const params = await segment.params;
  const commandName = params.commandName;

  if (!commandName || !allCommands[commandName]) {
    return NextResponse.json(
      {
        ok: false,
        error: `Command not found: ${commandName}`,
        availableCommands: Object.keys(allCommands),
      },
      { status: 404 },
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
      const decoded = JSON.parse(Buffer.from(sessionCookie.split("=")[1], "base64").toString());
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

  if (!session) {
    const sId = body.sessionId;
    const tId = body.tenantId ?? body.tenant_id;
    const wId = body.workspaceId ?? body.workspace_id;
    const aId = body.actorId ?? body.user_id;
    if (typeof sId === "string" && typeof tId === "string" && typeof wId === "string" && typeof aId === "string"
        && sId.length > 0 && tId.length > 0 && wId.length > 0 && aId.length > 0) {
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
    const authenticatedPayload = {
      ...body,
      sessionId: session.sessionId,
      tenantId: session.tenantId,
      workspaceId: session.workspaceId,
      actorId: session.actorId,
    };

    const result = await allCommands[commandName](authenticatedPayload);

    let viewProjection = null;
    const actorRole = (body.actorRole as string) || "operator";

    if (actorRole === "customer") {
      viewProjection = CustomerViewProjection;
    } else if (actorRole === "provider") {
      viewProjection = ProviderViewProjection;
    } else if (actorRole === "growth") {
      viewProjection = GrowthViewProjection;
    } else {
      viewProjection = OperatorViewProjection;
    }

    const projectedResult = result && (result as any).data && viewProjection ? viewProjection((result as any).data) : result;

    return NextResponse.json(
      {
        ok: true,
        output: projectedResult || result,
        viewProjection: viewProjection ? {
          actorRole,
          allowedActions: (viewProjection as any).allowedActions || [],
          visibleFields: (viewProjection as any).visibleFields || [],
        } : null,
        record: {
          invocationId: randomUUID(),
          capability: "commerce-product",
          command: commandName,
          invokedAt: new Date().toISOString(),
          actorRole,
        },
      },
      { status: 200 },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        error: message,
        requested: { capability: "commerce-product", commandName },
      },
      { status: 500 },
    );
  }
}

export async function GET(
  _request: Request,
  segment: { params: Promise<{ commandName: string }> },
) {
  const params = await segment.params;
  const commandName = params.commandName;
  return NextResponse.json(
    {
      capability: "commerce-product",
      commandName,
      availableCommands: Object.keys(allCommands),
      routeHelp: {
        method: "POST",
        path: `/api/capabilities/commerce-product/${commandName}`,
        body: "Input object for the command + session credentials",
      },
    },
    { status: 200 },
  );
}