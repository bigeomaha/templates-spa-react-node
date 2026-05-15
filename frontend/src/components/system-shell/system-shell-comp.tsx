"use client";

import React from "react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Sparkle } from "phosphor-react";

import { AppTrayComp } from "../app-tray/app-tray-comp";
import { PageBarComp } from "../page-bar/page-bar-comp";
import { WindowHostComp } from "../window-host/window-host-comp";
import { WindowRegistryProvider } from "../../lib/window-registry/window-registry-provider";
import type { IWindowDefinition } from "../../lib/window-registry/window-registry.types";
import { NexusChatComp } from "../nexus-chat/nexus-chat-comp";
import { WindowSearchRowComp } from "../window-search-row/window-search-row-comp";

interface ISystemShellCompProps {
  children: ReactNode;
  lockout_message?: string;
}

const LOCKOUT_MEDIA_QUERY = "(max-width: 767px)";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4001";

function ProjectsWindowContentComp(): JSX.Element {
  const [search_query, setSearchQuery] = React.useState<string>("");

  return (
    <section className="window-panel">
      <WindowSearchRowComp
        is_visible={true}
        value={search_query}
        placeholder="Search projects..."
        on_change={setSearchQuery}
      />
      <h3>Projects Window</h3>
      <p>Project explorer content will be mounted here.</p>
    </section>
  );
}

const WINDOW_DEFINITIONS: IWindowDefinition[] = [
  {
    window_id: "projects-window",
    app_key: "projects",
    title: "Projects",
    window_title_html: '<span class="window-title-primary">Projects</span>',
    accent_color: "rgba(80, 150, 255, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search projects...",
    default_position: { x: 58, y: 44 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return <ProjectsWindowContentComp />;
    },
  },
  {
    window_id: "ask-eric-window",
    app_key: "ask-eric",
    title: "Nexus / Chat",
    window_title_html:
      '<span class="window-title-primary">NEXUS</span><span class="window-title-divider">/</span><span class="window-title-secondary">CHAT</span>',
    window_logo_src: "/nexus-logo.svg",
    accent_color: "rgba(160, 90, 255, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search this project context...",
    default_position: { x: 96, y: 70 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return <NexusChatComp api_base_url={API_BASE_URL} />;
    },
  },
  {
    window_id: "skills-monitor-window",
    app_key: "skills-monitor",
    title: "Skills Monitor",
    window_title_html:
      '<span class="window-title-primary">Skills Monitor</span>',
    accent_color: "rgba(230, 80, 70, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Filter skill groups...",
    default_position: { x: 124, y: 78 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return (
        <section className="window-panel">
          <h3>Skills Monitor</h3>
          <p>Skills dashboards and metrics render in this window.</p>
        </section>
      );
    },
  },
  {
    window_id: "career-timeline-window",
    app_key: "career-timeline",
    title: "Career Timeline",
    window_title_html:
      '<span class="window-title-primary">Career Timeline</span>',
    accent_color: "rgba(215, 80, 160, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search years and milestones...",
    default_position: { x: 148, y: 95 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return (
        <section className="window-panel">
          <h3>Career Timeline</h3>
          <p>Timeline modules are loaded here.</p>
        </section>
      );
    },
  },
  {
    window_id: "contact-me-window",
    app_key: "contact-me",
    title: "Contact Me",
    window_title_html: '<span class="window-title-primary">Contact Me</span>',
    accent_color: "rgba(50, 210, 170, 0.95)",
    can_show_search: false,
    is_search_visible_by_default: false,
    search_placeholder: "",
    default_position: { x: 172, y: 112 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return (
        <section className="window-panel">
          <h3>Contact Me</h3>
          <p>Contact workflows will mount here.</p>
        </section>
      );
    },
  },
  {
    window_id: "screenshots-window",
    app_key: "screenshots",
    title: "Screenshots",
    window_title_html: '<span class="window-title-primary">Screenshots</span>',
    accent_color: "rgba(230, 160, 40, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search screenshots...",
    default_position: { x: 196, y: 128 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return (
        <section className="window-panel">
          <h3>Screenshots</h3>
          <p>Screenshot gallery placeholder.</p>
        </section>
      );
    },
  },
  {
    window_id: "resumes-docs-window",
    app_key: "resumes-docs",
    title: "Resumes and Docs",
    window_title_html:
      '<span class="window-title-primary">Resumes and Docs</span>',
    accent_color: "rgba(60, 200, 110, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: false,
    search_placeholder: "Search documents...",
    default_position: { x: 220, y: 145 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return (
        <section className="window-panel">
          <h3>Resumes and Docs</h3>
          <p>Document library placeholder.</p>
        </section>
      );
    },
  },
  {
    window_id: "about-eric-window",
    app_key: "about-eric",
    title: "Learn About / Eric Lackore Jr",
    window_title_html:
      '<span class="window-title-primary">Learn About</span><span class="window-title-divider">/</span><span class="window-title-secondary">Eric Lackore Jr</span>',
    accent_color: "rgba(140, 170, 200, 0.95)",
    can_show_search: true,
    is_search_visible_by_default: true,
    search_placeholder: "Search about Eric...",
    default_position: { x: 244, y: 162 },
    default_size: { width: 560, height: 480 },
    min_size: { width: 380, height: 320 },
    render_content: (): ReactNode => {
      return (
        <section className="window-panel">
          <header className="window-panel-header">
            <Sparkle aria-hidden="true" size={16} />
            <h3>About Eric</h3>
          </header>
          <p>
            Senior technical leader focused on scalable systems, AI-enabled
            workflows, and cross-functional product execution.
          </p>
          <p>
            This first reusable window is launched from the About Eric app tray
            icon and demonstrates dynamic title/content with contained
            scrolling.
          </p>
        </section>
      );
    },
  },
];

const getIsLockout = (): boolean => {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }

  return window.matchMedia(LOCKOUT_MEDIA_QUERY).matches;
};

export function SystemShellComp({
  children,
  lockout_message = "Viewport too small - this portfolio is optimized for tablets and larger.",
}: ISystemShellCompProps): JSX.Element {
  const [is_lockout, setIsLockout] = useState<boolean>(getIsLockout);
  const shell_main_ref = React.useRef<HTMLDivElement | null>(null);

  useEffect((): (() => void) | void => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const media_query_list = window.matchMedia(LOCKOUT_MEDIA_QUERY);

    const onMediaQueryChange = (event: MediaQueryListEvent): void => {
      setIsLockout(event.matches);
    };

    setIsLockout(media_query_list.matches);
    media_query_list.addEventListener("change", onMediaQueryChange);

    return (): void => {
      media_query_list.removeEventListener("change", onMediaQueryChange);
    };
  }, []);

  return (
    <div className="desktop" data-testid="system-shell">
      <div className="wp" aria-hidden="true" />

      {is_lockout ? (
        <div
          className="shell-lockout"
          role="status"
          aria-live="polite"
          data-testid="shell-lockout"
        >
          {lockout_message}
        </div>
      ) : (
        <WindowRegistryProvider window_definitions={WINDOW_DEFINITIONS}>
          <div className="shell-frame">
            <PageBarComp />
            <main className="shell-main" ref={shell_main_ref}>
              {children}
              <WindowHostComp
                desktop_ref={shell_main_ref}
                is_lockout={is_lockout}
              />
            </main>
            <AppTrayComp />
          </div>
        </WindowRegistryProvider>
      )}
    </div>
  );
}
