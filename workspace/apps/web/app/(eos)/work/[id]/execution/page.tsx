import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  WORKSPACE_SESSION_COOKIE,
  decodeWorkspaceSession
} from "@repo/core-kernel";
import { GlobalNavigation } from "@repo/presentation-ui-system/layouts";
import { ExecutionMonitoringPage } from "@repo/presentation-pages";

interface ExecutionRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ExecutionRoute({ params }: ExecutionRouteProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(WORKSPACE_SESSION_COOKIE);
  
  if (!sessionCookie?.value) {
    return (
      <main className="p-6">
        <p>Sesi tidak valid. Silakan login kembali.</p>
      </main>
    );
  }

  const session = await decodeWorkspaceSession(sessionCookie.value);
  if (!session || !session.tenantId || !session.workspaceId || !session.actorId) {
    return (
      <main className="p-6">
        <p>Sesi tidak valid. Silakan login kembali.</p>
      </main>
    );
  }

  const breadcrumbItems = [
    { label: "Home", href: "/my-reality" },
    { label: "My Work", href: "/work" },
    { label: id, href: `/work/${id}`, current: false },
    { label: "Execution", href: `/work/${id}/execution`, current: true },
  ];

  return (
    <GlobalNavigation
      userCapabilities={session.userCapabilities || []}
      productId="default"
      breadcrumbItems={breadcrumbItems}
    >
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <ExecutionMonitoringPage
          workId={id}
          fetchExecutionStatus={async (workId: string) => {
            "use server";
            return {
              workItems: [
                { id: `${workId}-item-1`, status: "completed", name: "Initial Work Setup" },
                { id: `${workId}-item-2`, status: "in_progress", name: "Execution Processing" },
                { id: `${workId}-item-3`, status: "pending", name: "Final Validation" },
              ],
            };
          }}
        />
      </main>
    </GlobalNavigation>
  );
}