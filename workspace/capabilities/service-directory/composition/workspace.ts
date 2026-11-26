// @ts-nocheck
export const serviceWorkspaceDescriptor = {
  id: "service-directory.workspace.default",
  capability: "service-directory",
  name: "Services Directory",
  icon: "services",
  path: "/workspace/services",
  requiresAuth: true,
  permissions: ["service:read", "service:write"],
};