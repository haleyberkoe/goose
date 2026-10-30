import type { ReactNode } from "react";
import Link from "@docusaurus/Link";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Layout from "@theme/Layout";
import {
  GitBranch,
  Github,
  HardDrive,
  MessageCircle,
  Newspaper,
  NotebookText,
  Plug,
  Puzzle,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

import styles from "./index.module.css";
import { GooseLogo } from "../components/GooseLogo";

function HeroSection() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroBadge}>
          Open Source · Apache 2.0 · Agentic AI Foundation
        </div>
        <div className={styles.heroLogo}>
          <GooseLogo />
        </div>
        <p className={styles.heroSubtitle}>
          Build custom agents or add intelligence to existing software with the{" "}
          <Link to="/docs/gdk/">goose Development Kit (GDK)</Link>. Use goose as
          an agentic harness on desktop and in the terminal with the LLM of your
          choice, including local models.
        </p>
        <div className={styles.heroActions}>
          <Link className="button button--primary button--lg" to="docs/gdk/">
            Explore GDK
          </Link>
          <Link
            className={`button button--outline button--lg ${styles.secondaryButton}`}
            to="docs/getting-started/installation"
          >
            Install goose
          </Link>
        </div>
        <div className={styles.heroStats}>
          <div className={styles.stat}>
            <span className={styles.statNumber}>55k+</span>
            <span className={styles.statLabel}>GitHub stars</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statNumber}>600+</span>
            <span className={styles.statLabel}>Contributors</span>
          </div>
          <div className={styles.statDivider} />
          <div className={styles.stat}>
            <span className={styles.statNumber}>70+</span>
            <span className={styles.statLabel}>MCP extensions</span>
          </div>
        </div>
      </div>
    </header>
  );
}

const capabilities = [
  {
    icon: SlidersHorizontal,
    title: "LLM flexibility",
    description:
      "Connect to 15+ providers, including Anthropic, OpenAI, Google, and OpenRouter. Use API keys or connect existing subscriptions through ACP.",
  },
  {
    icon: HardDrive,
    title: "Local model support",
    description:
      "Run open-weight models directly on your machine, with built-in downloads from Hugging Face and no need for Ollama or a separate model server.",
  },
  {
    icon: Plug,
    title: "Tool integrations",
    description:
      "Connect to 70+ MCP extensions. Use interactive buttons, forms, and visualizations inside goose with MCP Apps or your own extensions.",
  },
  {
    icon: NotebookText,
    title: "Reusable workflows",
    description:
      "Capture workflows as portable YAML recipes with instructions, extensions, parameters, and subrecipes.",
  },
  {
    icon: GitBranch,
    title: "Parallel subagents",
    description:
      "Run subagents in parallel for research, code review, and other tasks while keeping the main conversation focused.",
  },
  {
    icon: ShieldCheck,
    title: "Security controls",
    description:
      "Manage tool permissions, use sandbox mode, detect prompt injections, and review potentially unsafe actions with an adversary reviewer.",
  },
];

function FeaturesSection() {
  return (
    <section className={`${styles.section} ${styles.sectionAlt}`}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Why goose</h2>
        <div className={styles.capabilitiesGrid}>
          {capabilities.map(({ icon: Icon, title, description }) => (
            <div key={title} className={styles.capability}>
              <h3 className={styles.capabilityTitle}>
                <Icon className={styles.capabilityIcon} size={18} />
                {title}
              </h3>
              <p className={styles.capabilityDescription}>{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StandardsSection() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Built on open standards</h2>
        <div className={styles.standardsGrid}>
          <div className={styles.standardCard}>
            <h3>Model Context Protocol</h3>
            <p>
              <a href="https://modelcontextprotocol.io/" target="_blank" rel="noopener">MCP</a>{" "}
              is an open standard for connecting AI agents to tools and data. As
              an early adopter, goose offers 70+ documented extensions that
              connect agents to the services and systems you already use.
            </p>
            <Link to="/docs/category/mcp-servers">Browse MCP extensions →</Link>
          </div>
          <div className={styles.standardCard}>
            <h3>Agent Client Protocol</h3>
            <p>
              <a href="https://agentclientprotocol.com/" target="_blank" rel="noopener">ACP</a>{" "}
              is an open standard for communicating with coding agents. Use goose
              from editors like Zed, JetBrains, and VS Code, or connect other ACP
              agents, including Claude Code and Codex, as providers within goose.
            </p>
            <Link to="/docs/guides/zed">Set up goose in Zed →</Link>
          </div>
          <div className={styles.standardCard}>
            <h3>Agentic AI Foundation</h3>
            <p>
              goose is part of the{" "}
              <a href="https://aaif.io/" target="_blank" rel="noopener">
                Agentic AI Foundation
              </a>{" "}
              at the Linux Foundation. This gives the project a neutral home, with
              community governance that supports open collaboration and keeps its
              future independent of any single vendor.
            </p>
            <a href="https://aaif.io/" target="_blank" rel="noopener">
              Learn about AAIF →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function CommunitySection() {
  return (
    <section className={`${styles.section} ${styles.sectionAlt}`}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Community</h2>
        <p className={styles.sectionSubtitle}>
          An active community of developers, contributors, and users building
          extensions, sharing recipes, and pushing the boundaries of what local
          AI agents can do.
        </p>
        <div className={styles.communityGrid}>
          <a
            href="https://discord.gg/n8R5VaWDAn"
            target="_blank"
            rel="noopener"
            className={styles.communityCard}
          >
            <h3 className={styles.capabilityTitle}>
              <MessageCircle className={styles.capabilityIcon} size={18} />
              Discord
            </h3>
            <p>Ask questions, share your work, and connect with builders.</p>
          </a>
          <a
            href="https://github.com/aaif-goose/goose"
            target="_blank"
            rel="noopener"
            className={styles.communityCard}
          >
            <h3 className={styles.capabilityTitle}>
              <Github className={styles.capabilityIcon} size={18} />
              GitHub
            </h3>
            <p>Explore the code, report issues, and contribute to the project.</p>
          </a>
          <Link to="/extensions" className={styles.communityCard}>
            <h3 className={styles.capabilityTitle}>
              <Puzzle className={styles.capabilityIcon} size={18} />
              Extensions
            </h3>
            <p>Browse community-built extensions or share one of your own.</p>
          </Link>
          <Link to="/blog" className={styles.communityCard}>
            <h3 className={styles.capabilityTitle}>
              <Newspaper className={styles.capabilityIcon} size={18} />
              Blog
            </h3>
            <p>Read tutorials, release notes, and stories from the community.</p>
          </Link>
        </div>
      </div>
    </section>
  );
}

function InstallSection() {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Get started</h2>
        <div className={styles.installBlock}>
          <div className={styles.installDesktop}>
            <Link
              className="button button--primary button--lg"
              to="docs/getting-started/installation"
            >
              Download the desktop app
            </Link>
            <p className={styles.installPlatforms}>
              Available for macOS, Linux, and Windows
            </p>
          </div>
          <div className={styles.installDivider}>
            <span>or install the CLI</span>
          </div>
          <div className={styles.installTerminal}>
            <div className={styles.terminalBar}>
              <span className={styles.terminalDot} />
              <span className={styles.terminalDot} />
              <span className={styles.terminalDot} />
            </div>
            <pre className={styles.terminalBody}>
              <code>
{`curl -fsSL https://github.com/aaif-goose/goose/releases/download/stable/download_cli.sh | bash`}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function VideoSection() {
  return (
    <section className={`${styles.section} ${styles.sectionAlt}`}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>See goose in action</h2>
        <div className={styles.videoWrapper}>
          <iframe
            src="https://www.youtube.com/embed/D-DpDunrbpo"
            className={styles.video}
            title="vibe coding with goose"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout description="Your open source AI agent. Use goose on desktop or in the terminal, or build agents into your own applications with the goose Development Kit (GDK).">
      <HeroSection />
      <main>
        <FeaturesSection />
        <StandardsSection />
        <CommunitySection />
        <InstallSection />
        <VideoSection />
      </main>
    </Layout>
  );
}
