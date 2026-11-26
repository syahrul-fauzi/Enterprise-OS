// @ts-nocheck
import { serviceExperienceRoutes } from "../experience/routes/index.js";

export interface ServiceCompositionRouteDescriptor {
  readonly id: string;
  readonly path: string;
  readonly view: string;
  readonly label?: string;
  readonly requiresAuth?: boolean;
  readonly workspaceId?: string;
}

export const serviceCompositionRoutes: readonly ServiceCompositionRouteDescriptor[] = (() => {
  const out: ServiceCompositionRouteDescriptor[] = [];
  if (!serviceExperienceRoutes.paths) return out;
  for (const [id, pathEntry] of Object.entries(serviceExperienceRoutes.paths)) {
    if (pathEntry === null || pathEntry === undefined) continue;
    if (typeof pathEntry === "string") {
      out.push({
        id,
        path: pathEntry,
        view: id,
        label: id,
        requiresAuth: true,
        workspaceId: "service-directory.workspace.default",
      });
      continue;
    }
    const pe = pathEntry as { readonly path?: string; readonly view?: string; readonly label?: string };
    out.push({
      id,
      path: pe.path ?? "/services",
      view: pe.view ?? id,
      label: pe.label ?? id,
      requiresAuth: true,
      workspaceId: "service-directory.workspace.default",
    });
  }
  return out;
})();