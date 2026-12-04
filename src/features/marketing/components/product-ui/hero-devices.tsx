import { Banknote, CheckCheck, Megaphone } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import { PhoneFrame, TabletFrame } from "../kit/device";
import { FloatingChip } from "../kit/floating-chip";
import { PopIn } from "../kit/pop-in";

import { ParentApp } from "./parent-app";
import { PrincipalDashboard } from "./principal-dashboard";

/**
 * The hero composition: the dashboard in a tilted tablet, the parent app in a
 * phone over its start edge, and event chips around them.
 */
export function HeroDevices({ className }: { className?: string }) {
  const t = useTranslations("Product.chips");

  return (
    <div className={cn("relative mx-auto w-full max-w-5xl", className)}>
      <PopIn variant="device">
        <div className="transform-[perspective(2400px)_rotateX(9deg)_rotateY(-5deg)] rtl:transform-[perspective(2400px)_rotateX(9deg)_rotateY(5deg)]">
          <TabletFrame>
            <PrincipalDashboard />
          </TabletFrame>
        </div>
      </PopIn>

      <PopIn
        order={0}
        className="absolute -start-6 -bottom-16 hidden w-60 md:block lg:-start-16"
      >
        <PhoneFrame
          className="w-60 -rotate-3 rtl:rotate-3"
          screenClassName="h-[29rem]"
        >
          <ParentApp />
        </PhoneFrame>
      </PopIn>

      <PopIn order={1} className="absolute end-4 -top-6 sm:-end-6">
        <FloatingChip
          icon={CheckCheck}
          tone="green"
          tilt={2}
          title={t("marked")}
          detail={t("markedDetail")}
        />
      </PopIn>
      <PopIn
        order={2}
        className="absolute end-[-1.5rem] bottom-24 hidden sm:block lg:end-[-3.5rem]"
      >
        <FloatingChip
          icon={Banknote}
          tilt={-2}
          title={t("fee")}
          detail={t("feeDetail")}
        />
      </PopIn>
      <PopIn order={3} className="absolute start-1/3 -bottom-6 hidden lg:block">
        <FloatingChip
          icon={Megaphone}
          tone="amber"
          tilt={1}
          title={t("notice")}
          detail={t("noticeDetail")}
        />
      </PopIn>
    </div>
  );
}
