import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  WORKSPACE_SESSION_COOKIE,
  decodeWorkspaceSession
} from "@repo/core-kernel";
import { GlobalNavigation } from "@repo/presentation-ui-system/layouts";
import { EvidenceViewerPage } from "@repo/presentation-pages";

interface EvidenceRouteProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EvidenceRoute({ params }: EvidenceRouteProps) {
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
    { label: "Evidence", href: `/work/${id}/evidence`, current: true },
  ];

  return (
    <GlobalNavigation
      userCapabilities={session.userCapabilities || []}
      productId="default"
      breadcrumbItems={breadcrumbItems}
    >
      <main className="py-6 px-4 sm:px-6 lg:px-8">
        <EvidenceViewerPage
          workId={id}
          fetchEvidence={async (workId: string) => {
            "use server";
            return [
              { id: `${workId}-evidence-1`, name: "Initial Work Evidence" },
              { id: `${workId}-evidence-2`, name: "Execution Log Evidence" },
              { id: `${workId}-evidence-3`, name: "Final State Evidence" },
            ];
          }}
        />
      </main>
    </GlobalNavigation>
  );
}