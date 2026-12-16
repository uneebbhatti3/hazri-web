"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Component, startTransition } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useRouter } from "@/i18n/navigation";

function CardError({ onRetry }: { onRetry: () => void }) {
  const t = useTranslations("Dashboard.error");
  const router = useRouter();
  return (
    <Card role="alert">
      <CardContent>
        <Empty className="p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert aria-hidden="true" className="text-danger" />
            </EmptyMedia>
            <EmptyTitle className="text-base">{t("title")}</EmptyTitle>
            <EmptyDescription>{t("description")}</EmptyDescription>
          </EmptyHeader>
          <Button
            variant="outline"
            onClick={() =>
              startTransition(() => {
                router.refresh();
                onRetry();
              })
            }
          >
            {t("retry")}
          </Button>
        </Empty>
      </CardContent>
    </Card>
  );
}

/** Keeps one failing card from taking the dashboard down. Shows an error state with a retry. */
export class CardBoundary extends Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <CardError onRetry={() => this.setState({ failed: false })} />;
    }
    return this.props.children;
  }
}
