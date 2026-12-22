/** The flagship registry as localised card props for FlagshipStrip (on /use-cases and the homepage). */
import { localePath, pick, type Locale } from "~/i18n/config";
import { CHANNEL_MARKS } from "../index";
import { FLAGSHIPS } from "./index";

export const flagshipCards = (locale: Locale) =>
  FLAGSHIPS.map((f) => ({
    href: localePath(locale, `/use-cases/${f.slug}`),
    icon: f.icon,
    title: pick(f.title, locale),
    summary: pick(f.summary, locale),
    audience: pick(f.audience, locale),
    channels: f.channels.map((c) => CHANNEL_MARKS[c]),
  }));

/**
 * The self-serve "try it" link of a flagship page. Flagship slugs are the app's Starter Recipe ids:
 * the app keeps `?starter=` through sign-in and setup and opens the first Super Agent chat with the
 * scenario's goal ready to send.
 */
export const flagshipTryHref = (appUrl: string, slug: string) =>
  `${appUrl.replace(/\/+$/, "")}/?${new URLSearchParams({ starter: slug }).toString()}`;
