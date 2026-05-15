import Icon from "react-simple-icons";

export default function HomePage(): JSX.Element {
  return (
    <section
      className="shell-content-placeholder"
      aria-label="Portfolio content placeholder"
    >
      <h1 className="scp-title">personal-portfolio</h1>
      <p className="scp-copy">
        Window system is active. Use the app tray to center an icon and press
        Enter or click it to open, focus, resize, or move reusable windows.
      </p>

      <div className="scp-tech-row" aria-label="Current stack">
        <span className="scp-tech-item" title="React" aria-label="React">
          <Icon name="react" />
        </span>
        <span
          className="scp-tech-item"
          title="TypeScript"
          aria-label="TypeScript"
        >
          <Icon name="typescript" />
        </span>
        <span className="scp-tech-item" title="Node.js" aria-label="Node.js">
          <Icon name="nodedotjs" />
        </span>
        <span
          className="scp-tech-item"
          title="PostgreSQL"
          aria-label="PostgreSQL"
        >
          <Icon name="postgresql" />
        </span>
      </div>
    </section>
  );
}
