// @ts-nocheck
import type { CapabilityExperienceRoutes } from "../../../../packages/presentation/entities/dist/index.js";

export type ServiceRouteId =
  | "list"
  | "detail"
  | "create"
  | "workspace"
  | "default";

export interface ServiceRouteDefinition {
  readonly id: ServiceRouteId;
  readonly path: string;
  readonly view: string;
  readonly label?: string;
  readonly requiresAuth?: boolean;
}

export const serviceRoutes: Readonly<Record<ServiceRouteId, ServiceRouteDefinition>> = {
  default: {
    id: "default",
    path: "/services",
    view: "ServicesWorkspace",
    label: "Services",
    requiresAuth: true,
  },
  list: {
    id: "list",
    path: "/services/list",
    view: "ServicesWorkspace",
    label: "All Services",
    requiresAuth: true,
  },
  detail: {
    id: "detail",
    path: "/services/:id",
    view: "ServicesWorkspace",
    label: "Service Request Detail",
    requiresAuth: true,
  },
  create: {
    id: "create",
    path: "/services/create",
    view: "ServicesWorkspace",
    label: "Create Service Request",
    requiresAuth: true,
  },
  workspace: {
    id: "workspace",
    path: "/workspace/services",
    view: "ServicesWorkspace",
    label: "Services Workspace",
    requiresAuth: true,
  },
};

export const serviceExperienceRoutes: CapabilityExperienceRoutes = {
  capability: "service-directory",
  version: "1.0.0",
  paths: serviceRoutes,
};