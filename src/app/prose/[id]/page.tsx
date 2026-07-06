import { redirect } from "next/navigation";

export const runtime = "edge";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProseDetailPage({ params }: PageProps) {
  const { id } = await params;
  redirect(`/poems/${id}`);
}
