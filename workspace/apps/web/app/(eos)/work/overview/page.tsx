import { cookies } from "next/headers";
import {
  WORKSPACE_SESSION_COOKIE,
  decodeWorkspaceSession
} from "@repo/core-kernel";
import { GlobalNavigation } from "@repo/presentation-ui-system/layouts";
import { WorkOverviewPage } from "@repo/presentation-pages";

export default async function WorkOverviewRoute() {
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
    { label: "Overview", href: "/work/overview", current: true },
  ];

  return (
    <GlobalNavigation
      userCapabilities={session.userCapabilities || []}
      productId="default"
      breadcrumbItems={breadcrumbItems}
    >
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <WorkOverviewPage
          fetchWorkOverview={async () => {
            "use server";
            return {
              workItems: [],
              stats: [
                { label: "Total Work", value: 0 },
                { label: "In Progress", value: 0 },
                { label: "Completed", value: 0 },
                { label: "Overdue", value: 0 },
              ],
            };
          }}
        />
      </main>
    </GlobalNavigation>
  );
}