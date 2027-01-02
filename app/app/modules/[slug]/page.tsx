import { ModuleWorkspaceClient } from "./ModuleWorkspaceClient";

export default async function ModuleWorkspace({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ModuleWorkspaceClient slug={slug} />;
}
