import { Compass } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function NotFoundView({ fullScreen = true, inApp = false }: { fullScreen?: boolean; inApp?: boolean }) {
  const t = useTranslations("notFound");
  const Wrapper = fullScreen ? "main" : "div";
  return (
    <Wrapper className={cn("grid place-items-center px-6 py-16", fullScreen ? "min-h-dvh" : "min-h-[60dvh]")}>
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="grid size-20 place-items-center rounded-3xl bg-primary/10 text-primary">
          <Compass className="size-10" strokeWidth={1.5} />
        </div>
        <div dir="ltr" className="mt-6 text-6xl font-extrabold text-primary/90">404</div>
        <h1 className="mt-4 text-2xl font-extrabold">{t("title")}</h1>
        <p className="mt-2 leading-7 text-muted-foreground">{t("description")}</p>
        <Link href={inApp ? "/gadwly" : "/"} className={cn(buttonVariants({ size: "lg" }), "mt-8")}>
          {t("backHome")}
        </Link>
      </div>
    </Wrapper>
  );
}
