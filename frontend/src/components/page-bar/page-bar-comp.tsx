import React from "react";
import { ChevronDown, Search } from "lucide-react";

export function PageBarComp(): JSX.Element {
  return (
    <header className="menubar" role="banner">
      <div className="mb-brand" tabIndex={0}>
        <div className="mb-logo">
          <img
            className="mb-logo-img"
            src="/eric-lackore-logo.svg"
            alt="Eric Lackore logo"
          />
        </div>
        <span className="mb-brand-name">Eric Lackore</span>
      </div>

      <nav className="mb-nav" aria-label="Primary">
        <button type="button" className="mb-nav-item">
          Files
          <ChevronDown className="mb-nav-caret" aria-hidden="true" size={16} />
        </button>
        <button type="button" className="mb-nav-item">
          Skills
          <ChevronDown className="mb-nav-caret" aria-hidden="true" size={16} />
        </button>
        <button type="button" className="mb-nav-item">
          Projects
          <ChevronDown className="mb-nav-caret" aria-hidden="true" size={16} />
        </button>
      </nav>

      <div className="mb-right">
        <button type="button" className="mb-search-ic" aria-label="Search">
          <Search aria-hidden="true" size={18} />
        </button>
        <div className="mb-sep" aria-hidden="true" />

        <button
          type="button"
          className="mb-eric"
          aria-label="Open Nexus assistant"
        >
          <span className="eric-orb" aria-hidden="true">
            <img className="nexus-orb-img" src="/nexus-logo.svg" alt="" />
            <span className="eric-orb-ring" />
          </span>
          <span className="mb-eric-txt">NEXUS</span>
          <span className="mb-eric-dot" aria-hidden="true" />
        </button>

        <div className="mb-sep" aria-hidden="true" />
        <div className="mb-dt">
          <strong>Mon May 11</strong> 3:52 PM
        </div>
      </div>
    </header>
  );
}
