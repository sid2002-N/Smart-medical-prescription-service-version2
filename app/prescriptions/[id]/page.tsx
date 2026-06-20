import { Prescription } from "@/components/Prescription";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Prescription id={id} />;
}
