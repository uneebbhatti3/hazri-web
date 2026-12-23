import { currentRoleId } from "@/config/permissions";
import { OwnerDashboard } from "@/features/(app)/dashboard";
import { CustomHome } from "@/features/(app)/roles";
import { SYSTEM_SCOPE } from "@/lib/mock/roles-shared";

export default function DashboardPage() {
  // A custom role has no dashboard of its own: it gets a minimal home.
  return currentRoleId in SYSTEM_SCOPE ? <OwnerDashboard /> : <CustomHome />;
}
