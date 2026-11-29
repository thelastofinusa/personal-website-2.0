"use client";

import { useEffect, useState } from "react";

interface UseLocationTimeOptions {
  /** IANA time zone, e.g. "Africa/Lagos" */
  timeZone: string;
  /** Human readable place, e.g. "FCT Abuja, Nigeria" */
  place: string;
  /** Flag emoji, e.g. "🇳🇬" */
  flag?: string;
}

/**
 * Live local time for a fixed place.
 *
 * The previous version resolved the place from the `country-state-city`
 * dataset, which shipped the whole country/state database to every page
 * (the contact section renders on all of them) just to look up one constant.
 * The time only shows hours and minutes, so it also re-renders once a minute
 * (aligned to the minute boundary) instead of once a second.
 */
export const useLocationTime = ({
  timeZone,
  place,
  flag = "",
}: UseLocationTimeOptions) => {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone,
    });

    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      setTime(formatter.format(new Date()));
      timeout = setTimeout(tick, 60_000 - (Date.now() % 60_000));
    };

    tick();

    return () => clearTimeout(timeout);
  }, [timeZone]);

  return {
    time,
    flag,
    place,
    locationWithFlag: `${place} ${flag}`.trim(),
  };
};
