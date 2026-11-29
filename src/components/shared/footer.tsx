/** biome-ignore-all lint/a11y/useSemanticElements: skipped */
"use client";
import type confetti from "canvas-confetti";
import { motion, useScroll, useTransform } from "motion/react";
import type { Route } from "next";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site.config";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { resolveIcon } from "@/lib/icons";
import { cn, decodeString } from "@/lib/utils";
import { useSoundFx } from "../provider/sound-fx";
import { toast } from "../reusable/shadcn/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../reusable/shadcn/tooltip";
import { Container } from "./container";
import { FadeLine } from "./fade-line";

const shouldInclude: string[] = [
  "twitter",
  "linkedin",
  "instagram",
  "github",
  "telegram",
  "youtube",
];

export const Footer = () => {
  const { play } = useSoundFx();
  const { copy } = useCopyToClipboard();
  const email = decodeString(siteConfig.author.email);

  const footerRef = useRef<HTMLElement>(null);
  const trackerRef = useRef<HTMLDivElement>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const [copied, setCopied] = useState(false);

  // 1. Keep our ghost element the exact same height as the footer
  useEffect(() => {
    if (!footerRef.current) return;

    const observer = new ResizeObserver(() => {
      if (footerRef.current) {
        setFooterHeight(footerRef.current.offsetHeight);
      }
    });

    observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  // 2. Track the invisible ghost sibling instead of the sticky footer
  const { scrollYProgress } = useScroll({
    target: trackerRef,
    offset: ["start end", "end end"],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.85, 1]);

  const handleCopy = async (
    event:
      | React.MouseEvent<HTMLDivElement>
      | React.KeyboardEvent<HTMLDivElement>,
  ) => {
    copy(email);
    setCopied(true);
    play("success");
    toast.add({
      type: "success",
      title: "Yoinked to your clipboard",
      description: "Email secured. Go paste it like you mean it.",
    });

    let origin = { x: 0.5, y: 0.5 };

    if ("clientX" in event && event.clientX > 0) {
      origin = {
        x: event.clientX / window.innerWidth,
        y: event.clientY / window.innerHeight,
      };
    } else if (event.currentTarget) {
      const rect = event.currentTarget.getBoundingClientRect();
      origin = {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight,
      };
    }

    const { default: confettiFn }: { default: typeof confetti } = await import(
      "canvas-confetti"
    );
    confettiFn({
      zIndex: 9999,
      particleCount: 200,
      spread: 800,
      origin,
    });
  };

  return (
    <React.Fragment>
      <div
        ref={trackerRef}
        aria-hidden="true"
        className="pointer-events-none -z-50 w-full opacity-0"
        style={{
          height: `${footerHeight}px`,
          marginBottom: `-${footerHeight}px`,
        }}
      />

      <footer
        ref={footerRef}
        className="bg-background border-border/60 sticky bottom-0 flex flex-col overflow-hidden border-t"
      >
        <div
          aria-hidden="true"
          className="from-primary/8 pointer-events-none absolute inset-x-0 top-0 h-72 bg-radial-[ellipse_at_top] via-transparent to-transparent"
        />

        <motion.div
          style={{ opacity, scale }}
          transformTemplate={({ scale }) => `scale(${scale})`}
          className="relative origin-bottom pt-24 pb-10 md:pt-32"
        >
          <Container size="md" className="mb-8 sm:mb-14 md:mb-20">
            <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:items-end md:gap-6 md:text-left">
              <div className="space-y-1.5">
                <span className="text-muted-foreground inline-flex items-center gap-2 text-xs">
                  <span className="bg-primary size-1.5 rounded-full" />
                  <span>Open to ideas &amp; collaborations</span>
                </span>
                <p className="text-foreground text-sm font-normal sm:text-base">
                  Let&apos;s connect.{" "}
                  <span className="text-muted-foreground">
                    I&apos;m always down for a chat.
                  </span>
                </p>
              </div>

              <div className="mx-auto mb-0.5 flex items-center gap-1.5 md:mr-0">
                {siteConfig.socials
                  .filter((item) =>
                    shouldInclude.includes(item.platform.toLowerCase()),
                  )
                  .map((social) => {
                    const Icon = resolveIcon(social.platform);

                    return (
                      <Tooltip key={social.platform}>
                        <TooltipTrigger
                          render={
                            <Link
                              href={social.url as Route}
                              target="_blank"
                              className="group border-border/70 bg-card/60 hover:border-primary/40 hover:bg-primary/10 flex size-9 items-center justify-center rounded-full border transition-all duration-200 hover:-translate-y-0.5"
                              title={social.platform}
                              aria-description={social.platform}
                              onClick={() => play("forward")}
                            >
                              <Icon className="text-muted-foreground group-hover:text-primary size-4 transition-colors" />
                            </Link>
                          }
                        />
                        <TooltipContent
                          className="flex flex-col items-center gap-0!"
                          sideOffset={10}
                        >
                          <span className="capitalize">{social.platform}</span>
                          <span>@{siteConfig.author.username}</span>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
              </div>
            </div>
          </Container>

          <Container>
            <div
              role="button"
              tabIndex={0}
              data-click-copy
              onClick={handleCopy}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleCopy(event);
                }
              }}
              className="group focus-visible:ring-primary relative cursor-pointer rounded-2xl py-2 transition-transform duration-200 outline-none focus-visible:ring-2 active:scale-[0.99]"
            >
              <svg
                className="h-auto w-full transition-opacity duration-300 group-hover:opacity-90"
                viewBox="0 0 649 108"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title>click to copy email</title>
                <path
                  className="transition-colors duration-300"
                  fill="var(--foreground)"
                  d="M33.28 78.464H36.224C36.224 97.152 33.152 107.776 22.144 107.776C13.44 107.776 9.216 102.016 9.216 84.992V42.752H-1.43051e-06V39.04C9.088 38.912 12.544 31.36 13.056 20.352H16.256V38.4H31.872V42.752H16.384V80.512C16.384 92.928 17.024 101.76 24.064 101.76C30.208 101.76 33.28 94.464 33.28 78.464ZM55.768 52.736V93.44C55.768 101.376 56.664 103.04 63.832 103.04V105.728H40.408V103.04C47.704 103.04 48.728 101.376 48.728 93.44L48.6 15.488C48.6 7.55202 48.856 6.14402 41.432 9.60002L40.28 7.16802L49.88 2.68802L54.488 0.640022L55.768 2.04802V48.384H56.152C61.656 41.216 66.776 36.224 74.456 36.224C83.544 36.224 87.256 43.136 87.256 53.504V93.44C87.256 101.376 88.152 103.04 95.576 103.04V105.728H72.28V103.04C79.448 103.04 80.344 101.376 80.344 93.44V53.888C80.344 46.08 77.016 42.624 71.896 42.624C65.752 42.624 60.76 46.848 55.768 52.736ZM139.853 78.72H142.541C140.493 99.072 132.173 107.776 121.933 107.776C108.749 107.776 101.069 93.312 101.069 73.088C101.069 52.736 109.005 36.224 122.445 36.224C134.733 36.224 141.773 49.152 141.773 68.224H108.493V70.656C108.493 87.424 114.125 101.248 124.237 101.248C130.125 101.248 136.909 96.256 139.853 78.72ZM122.573 40.576C114.253 40.576 109.901 51.328 108.749 63.872H134.221C134.221 52.224 131.149 40.576 122.573 40.576ZM164.021 2.04802V93.44C164.021 101.376 164.917 103.04 172.341 103.04V105.728H148.405V103.04C155.957 103.04 156.853 101.376 156.853 93.44V15.36C156.853 7.42403 156.981 6.01602 149.557 9.47202L148.405 6.91203L158.133 2.56002L162.613 0.640022L164.021 2.04802ZM225.036 92.16H227.724C227.596 100.864 225.42 107.776 218.508 107.776C212.748 107.776 209.42 103.168 209.42 93.696V88.576C205.964 101.248 199.436 107.776 191.116 107.776C182.668 107.776 178.06 100.992 178.06 92.928C178.06 77.056 195.34 69.632 209.42 62.848V55.552C209.42 44.416 205.324 40.448 198.54 40.448C193.036 40.448 188.812 43.136 188.812 47.872C188.812 50.944 190.604 52.096 190.604 54.784C190.604 57.472 189.068 59.264 186.252 59.264C182.796 59.264 181.004 56.32 181.004 52.224C181.004 43.264 189.068 36.096 199.82 36.096C209.42 36.096 216.46 41.856 216.46 55.424V94.72C216.46 101.76 218.124 103.296 220.172 103.296C222.86 103.296 224.908 100.736 225.036 92.16ZM193.292 101.248C199.052 101.248 205.452 95.744 209.42 81.792V66.56C197.9 72.704 185.484 78.976 185.484 91.136C185.484 96.896 188.044 101.248 193.292 101.248ZM251.781 107.776C246.149 107.776 241.669 105.216 239.237 103.296C237.573 102.016 236.549 102.4 235.909 103.936L235.013 106.496H232.453L231.813 79.616H234.245C235.909 95.744 243.077 103.424 251.269 103.424C257.669 103.424 260.997 98.56 260.997 91.392C260.997 84.864 258.053 82.176 246.405 71.936C236.165 63.104 232.581 58.752 232.581 51.84C232.581 42.752 238.853 36.224 247.941 36.224C253.317 36.224 256.901 38.656 258.949 40.448C260.613 41.984 261.893 41.344 262.149 39.808L262.661 37.12H265.221L265.477 58.624H262.917C261.893 48.64 257.029 40.576 248.453 40.576C242.949 40.576 238.981 44.544 238.981 50.432C238.981 56.32 242.821 59.648 251.141 66.688C262.533 76.416 267.525 81.792 267.525 90.624C267.525 102.016 260.229 107.776 251.781 107.776ZM306.28 78.464H309.224C309.224 97.152 306.152 107.776 295.144 107.776C286.44 107.776 282.216 102.016 282.216 84.992V42.752H273V39.04C282.088 38.912 285.544 31.36 286.056 20.352H289.256V38.4H304.872V42.752H289.384V80.512C289.384 92.928 290.024 101.76 297.064 101.76C303.208 101.76 306.28 94.464 306.28 78.464ZM340.258 107.776C326.05 107.776 316.194 92.416 316.194 72.32C316.194 52.48 324.898 36.224 340.258 36.224C354.338 36.224 364.194 51.584 364.194 71.68C364.194 91.52 355.49 107.776 340.258 107.776ZM341.922 103.296C352.29 103.296 356.77 90.112 356.77 77.184C356.77 59.776 350.754 40.704 338.594 40.704C328.098 40.704 323.618 53.888 323.618 66.944C323.618 84.352 329.634 103.296 341.922 103.296ZM421.572 37.76V93.44C421.572 101.376 422.468 103.04 429.892 103.04V105.728H406.084V103.04C413.508 103.04 414.404 101.376 414.404 93.44V51.584C414.404 46.848 414.404 42.752 407.748 42.752H387.652V93.44C387.652 101.376 389.06 103.04 399.94 103.04V105.728H371.524V103.04C379.588 103.04 380.612 101.376 380.612 93.44V42.752H372.292V39.552L380.612 38.656V26.496C380.612 7.29602 390.084 2.28882e-05 402.5 2.28882e-05C410.82 2.28882e-05 419.012 5.24802 419.012 10.88C419.012 13.568 417.092 15.488 414.276 15.488C411.588 15.488 410.308 13.44 408.516 10.752C406.34 7.29602 404.292 4.86402 400.196 4.86402C393.284 4.86402 387.652 9.60002 387.652 25.472V38.4H410.052C414.404 38.4 417.348 37.76 420.292 36.224L421.572 37.76ZM436.176 105.728V103.04C443.472 103.04 444.496 101.376 444.496 93.44V50.816C444.496 42.752 444.624 41.344 437.072 44.416L436.048 41.856L449.872 36.224L451.536 37.632V48.384H451.92C457.424 41.216 462.544 36.224 470.224 36.224C479.312 36.224 483.152 43.136 483.152 53.504V93.44C483.152 101.376 484.048 103.04 491.344 103.04V105.728H468.048V103.04C475.216 103.04 476.112 101.376 476.112 93.44V53.888C476.112 46.208 472.912 42.624 467.664 42.624C461.52 42.624 456.656 46.848 451.536 52.736V93.44C451.536 101.376 452.432 103.04 459.6 103.04V105.728H436.176ZM535.475 107.648L533.811 106.24L533.555 96L533.171 95.872C529.203 102.144 522.547 107.776 514.739 107.776C506.419 107.776 502.579 100.736 502.579 90.624V51.712C502.579 43.776 502.579 42.368 494.899 45.056L494.003 42.496L508.339 37.504L509.747 38.912V89.728C509.747 97.664 512.435 101.504 517.555 101.504C523.187 101.504 529.203 97.024 533.555 91.52V51.712C533.555 43.776 533.555 42.368 525.875 45.056L524.979 42.496L539.315 37.504L540.723 38.912V93.056C540.723 101.12 540.595 102.528 548.403 99.2L549.427 101.76L539.315 105.984L535.475 107.648ZM575.781 107.776C570.149 107.776 565.669 105.216 563.237 103.296C561.573 102.016 560.549 102.4 559.909 103.936L559.013 106.496H556.453L555.813 79.616H558.245C559.909 95.744 567.077 103.424 575.269 103.424C581.669 103.424 584.997 98.56 584.997 91.392C584.997 84.864 582.053 82.176 570.405 71.936C560.165 63.104 556.581 58.752 556.581 51.84C556.581 42.752 562.853 36.224 571.941 36.224C577.317 36.224 580.901 38.656 582.949 40.448C584.613 41.984 585.893 41.344 586.149 39.808L586.661 37.12H589.221L589.477 58.624H586.917C585.893 48.64 581.029 40.576 572.453 40.576C566.949 40.576 562.981 44.544 562.981 50.432C562.981 56.32 566.821 59.648 575.141 66.688C586.533 76.416 591.525 81.792 591.525 90.624C591.525 102.016 584.229 107.776 575.781 107.776ZM645.411 92.16H648.099C647.971 100.864 645.795 107.776 638.883 107.776C633.123 107.776 629.795 103.168 629.795 93.696V88.576C626.339 101.248 619.811 107.776 611.491 107.776C603.043 107.776 598.435 100.992 598.435 92.928C598.435 77.056 615.715 69.632 629.795 62.848V55.552C629.795 44.416 625.699 40.448 618.915 40.448C613.411 40.448 609.187 43.136 609.187 47.872C609.187 50.944 610.979 52.096 610.979 54.784C610.979 57.472 609.443 59.264 606.627 59.264C603.171 59.264 601.379 56.32 601.379 52.224C601.379 43.264 609.443 36.096 620.195 36.096C629.795 36.096 636.835 41.856 636.835 55.424V94.72C636.835 101.76 638.499 103.296 640.547 103.296C643.235 103.296 645.283 100.736 645.411 92.16ZM613.667 101.248C619.427 101.248 625.827 95.744 629.795 81.792V66.56C618.275 72.704 605.859 78.976 605.859 91.136C605.859 96.896 608.419 101.248 613.667 101.248Z"
                />
              </svg>

              <span
                className={cn(
                  "border-border/80 bg-card/90 text-muted-foreground group-hover:border-primary/40 group-hover:text-foreground pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1 text-xs font-medium shadow-xs backdrop-blur-xs transition-all duration-200",
                  copied
                    ? "border-primary/40 bg-primary/10 text-primary opacity-100"
                    : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                )}
              >
                {copied ? "Copied to clipboard" : "Click to copy email"}
              </span>
            </div>
          </Container>

          <Container size="md" className="relative pt-6 md:pt-10">
            <FadeLine className="relative mx-auto" />

            <div className="flex flex-col items-center justify-between gap-2 pt-8 text-center md:flex-row md:text-right">
              <span className="text-muted-foreground/80 text-sm">{email}</span>
              <p className="text-muted-foreground text-sm font-normal">
                © {new Date().getFullYear()} Still shipping. Still figuring it
                out.
              </p>
            </div>
          </Container>
        </motion.div>
      </footer>
    </React.Fragment>
  );
};
