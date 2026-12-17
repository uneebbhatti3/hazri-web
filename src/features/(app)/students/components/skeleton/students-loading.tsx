import {
  ListSkeleton,
  ProfileHeaderSkeleton,
  SummarySkeleton,
  TabSkeleton,
} from "./skeletons";

/** The list page as skeletons, for the route's loading.tsx. */
export function StudentsLoading() {
  return (
    <div className="grid gap-4">
      <SummarySkeleton />
      <ListSkeleton />
    </div>
  );
}

/** The profile as skeletons, for its loading.tsx. */
export function ProfileLoading() {
  return (
    <div className="grid gap-4">
      <ProfileHeaderSkeleton />
      <TabSkeleton />
    </div>
  );
}
