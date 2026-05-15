import Icon from "react-simple-icons";

export default function HomePage(): JSX.Element {
  return (
    <section
      className="shell-content-placeholder"
      aria-label="Portfolio content placeholder"
    >
      <h1 className="scp-title">personal-portfolio</h1>
      <p className="scp-copy">
        Global shell is active. Future portfolio windows and widgets render in
        this center content area.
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
