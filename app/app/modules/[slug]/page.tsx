import { notFound } from "next/navigation";
import { formatsFor, getModule } from "@/lib/formats";
import { ModuleWorkspaceClient } from "./ModuleWorkspaceClient";

export default async function ModuleWorkspace({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();
  const formats = formatsFor(mod.id);

  return <ModuleWorkspaceClient mod={mod} formats={formats} />;
}
