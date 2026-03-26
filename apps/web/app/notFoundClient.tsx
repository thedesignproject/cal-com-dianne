"use client";

import {
  getOrgDomainConfigFromHostname,
  subdomainSuffix,
} from "@calcom/features/ee/organizations/lib/orgDomains";
import { IS_CALCOM, SUPPORT_MAIL_ADDRESS, WEBSITE_URL } from "@calcom/lib/constants";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { Icon } from "@calcom/ui/components/icon";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";

enum PageType {
  ORG = "ORG",
  TEAM = "TEAM",
  USER = "USER",
  OTHER = "OTHER",
}

function getPageInfo(pathname: string, host: string) {
  const { isValidOrgDomain, currentOrgDomain } = getOrgDomainConfigFromHostname({ hostname: host });
  const [routerUsername] = pathname?.replace("%20", "-").split(/[?#]/) ?? [];
  if (routerUsername && (!isValidOrgDomain || !currentOrgDomain)) {
    const splitPath = routerUsername.split("/");
    if (splitPath[1] === "team" && splitPath.length === 3) {
      return {
        username: splitPath[2],
        pageType: PageType.TEAM,
        url: `${WEBSITE_URL}/signup?callbackUrl=settings/teams/new%3Fslug%3D${splitPath[2].replace("/", "")}`,
      };
    } else {
      return {
        username: routerUsername,
        pageType: PageType.USER,
        url: `${WEBSITE_URL}/signup?username=${routerUsername.replace("/", "")}`,
      };
    }
  } else {
    return {
      username: currentOrgDomain ?? "",
      pageType: PageType.ORG,
      url: `${WEBSITE_URL}/signup?callbackUrl=settings/organizations/new%3Fslug%3D${
        currentOrgDomain?.replace("/", "") ?? ""
      }`,
    };
  }
}

export function NotFound({ host }: { host: string }) {
  const { t } = useLocale();
  const pathname = usePathname() ?? "";
  const { username, pageType, url } = getPageInfo(pathname, host);
  const isBookingSuccessPage = pathname?.startsWith("/booking");
  const isSubpage = pathname?.includes("/", 2) || isBookingSuccessPage;
  const isInsights = pathname?.startsWith("/insights");

  useLayoutEffect(() => {
    if (typeof window !== "undefined") {
      window.CalComPageStatus = "404";
    }
  }, []);

  if (isInsights) {
    return (
      <div className="min-h-screen bg-white px-4" data-testid="404-page">
        <main className="mx-auto max-w-xl pb-6 pt-16 sm:pt-24">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-black">{t("error_404")}</p>
            <h1 className="font-cal mt-2 text-4xl font-extrabold text-gray-900 sm:text-5xl">
              {t("feature_currently_disabled") ?? "Feature is currently disabled"}
            </h1>
          </div>
          <div className="mt-12">
            <div className="mt-8">
              <Link href={WEBSITE_URL} className="text-base font-medium text-black hover:text-gray-500">
                {t("or_go_back_home")}
                <span aria-hidden="true"> &rarr;</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-default flex min-h-screen flex-col" data-testid="404-page">
      <div className="flex flex-1 flex-col md:flex-row">
        {/* Left Side — Content */}
        <div className="flex flex-1 flex-col justify-center px-8 py-16 md:px-20 lg:px-24">
          <div className="flex max-w-lg flex-col gap-6">
            {/* Badge */}
            <div className="bg-subtle flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-default text-sm font-medium">{t("error_404")}</span>
            </div>

            {/* Heading */}
            <h1 className="font-cal text-emphasis text-4xl leading-tight tracking-tight md:text-5xl md:leading-tight">
              {isBookingSuccessPage ? t("booking_not_found") : t("page_doesnt_exist")}
            </h1>

            {/* Description */}
            <p className="text-subtle text-base leading-relaxed md:text-lg">{t("404_description")}</p>

            {/* Smart Username/Team/Org Registration CTA */}
            {!isSubpage && IS_CALCOM && pageType !== PageType.OTHER && username && (
              <a
                target="_blank"
                href={url}
                rel="noreferrer"
                className="border-subtle bg-subtle hover:bg-emphasis flex items-center gap-4 rounded-lg border p-4 transition-colors">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50">
                  <Icon name="check" className="h-5 w-5 text-green-500" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-emphasis text-sm font-medium">
                    {t("register")}{" "}
                    <strong className="text-green-600">
                      {`${pageType === PageType.TEAM ? `${new URL(WEBSITE_URL).host}/team/` : ""}${username}${
                        pageType === PageType.ORG ? `.${subdomainSuffix()}` : ""
                      }`}
                    </strong>
                  </p>
                  <p className="text-subtle text-sm">{t(`404_claim_entity_${pageType.toLowerCase()}`)}</p>
                </div>
                <Icon name="chevron-right" className="text-muted h-5 w-5 shrink-0" aria-hidden="true" />
              </a>
            )}

            {(isSubpage || !IS_CALCOM) &&
              pageType !== PageType.ORG &&
              pageType !== PageType.TEAM &&
              username && (
                <p className="text-default text-base">
                  {t(`404_the_${pageType.toLowerCase()}`)}{" "}
                  <strong className="text-green-600">{username}</strong> {t("is_still_available")}
                </p>
              )}

            {/* Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <Link
                href={WEBSITE_URL}
                className="bg-inverted text-inverted inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90">
                {t("return_to_home")}
              </Link>
              <a
                href={`mailto:${SUPPORT_MAIL_ADDRESS}`}
                className="border-subtle text-default inline-flex items-center justify-center rounded-lg border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-subtle">
                {t("contact_support")}
              </a>
            </div>
          </div>
        </div>

        {/* Right Side — Illustration */}
        <div className="bg-subtle hidden flex-1 items-center justify-center md:flex">
          <Image
            src="/static/illustrations/under-construction.png"
            alt={t("page_doesnt_exist")}
            width={520}
            height={460}
            className="object-contain"
            priority
          />
        </div>
      </div>
    </div>
  );
}
