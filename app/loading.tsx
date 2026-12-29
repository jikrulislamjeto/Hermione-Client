import { EventGridSkeleton, PageHeadingSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <div className="section-container py-12">
      <PageHeadingSkeleton />
      <div className="mt-8">
        <EventGridSkeleton count={6} />
      </div>
    </div>
  );
}
