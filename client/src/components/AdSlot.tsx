import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

type AdSlotProps = {
	  format: "banner-mobile" | "banner-wide" | "widget" | "social";
  className?: string;
  onVisibilityChange?: (visible: boolean) => void;
};

type AdConfig = {
  key?: string;
  width: number;
  height: number;
  src: string;
	  containerId?: string;
	  standalone?: boolean;
};

const configs: Record<AdSlotProps["format"], AdConfig> = {
  "banner-mobile": {
    key: "f7ec2e945b89087ece5f4d935e9a9589",
    width: 320,
    height: 50,
    src: "https://bauval.org/22/f7ec2e945b89087ece5f4d935e9a9589",
  },
  "banner-wide": {
    key: "713831b5efe59643c2a4d2bb02e0e36b",
    width: 728,
    height: 90,
    src: "https://bauval.org/22/713831b5efe59643c2a4d2bb02e0e36b",
  },
	  widget: {
    width: 320,
    height: 180,
    src: "https://bauval.org/21/9a31f43dd2edf4cb38a1e675e66ac45a",
	    containerId: "container-9a31f43dd2edf4cb38a1e675e66ac45a",
	  },
	  social: {
	    width: 1,
	    height: 1,
	    src: "https://bauval.org/14/aae296d4511bbf481b9306bdf1a06056",
	    standalone: true,
	  },
};

export function AdSlot({ format, className = "", onVisibilityChange }: AdSlotProps) {
  const config = configs[format];
  const slotRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || loaded) return;

    const load = () => {
      if (loaded || !slot.isConnected) return;
      if (config.containerId) {
        const container = document.createElement("div");
        container.id = config.containerId;
        container.className = "ad-widget-frame";
        slot.appendChild(container);
	      } else if (!config.standalone) {
        const win = window as Window & { atOptions?: Record<string, unknown> };
        win.atOptions = {
          key: config.key,
          format: "iframe",
          height: config.height,
          width: config.width,
          params: {},
        };
      }

      const script = document.createElement("script");
      script.async = true;
      script.src = config.src;
      script.setAttribute("data-cfasync", "false");
      script.setAttribute("fetchpriority", "high");
      slot.appendChild(script);
      setLoaded(true);
      trackEvent({ type: "ad_impression", format });
      if (format === "social") {
        const observer = new MutationObserver(() => {
          const rendered = Boolean(slot.querySelector("iframe, img, object, embed, [data-ad], [id^=container-]"));
          if (rendered) { onVisibilityChange?.(true); observer.disconnect(); }
        });
        observer.observe(slot, { childList: true, subtree: true });
        window.setTimeout(() => {
          const rendered = Boolean(slot.querySelector("iframe, img, object, embed, [data-ad], [id^=container-]"));
          if (!rendered) onVisibilityChange?.(false);
          observer.disconnect();
        }, 3500);
      } else onVisibilityChange?.(true);
    };

    if (!("IntersectionObserver" in window)) {
      load();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          load();
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(slot);
    return () => observer.disconnect();
  }, [config, loaded, format, onVisibilityChange]);

  return (
    <aside className={`ad-slot ${format} ${className}`} aria-label="Publicidade">
      <span className="ad-label">Publicidade</span>
      <div
        ref={slotRef}
        className="ad-slot-content"
	        style={{ minHeight: format === "widget" ? 180 : config.height }}
      />
    </aside>
  );
}
