import { useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import {
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  ExternalLink,
  Factory,
  FileArchive,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const palette = {
  navy: '#0f1b3d',
  teal: '#14b8a6',
  tealDark: '#0f766e',
  bg: '#f4f7fb',
  card: '#ffffff',
  text: '#0f172a',
  muted: '#475569',
  border: '#d8e2f0',
}

const stats = [
  { title: 'Total Hours', value: '100,000', icon: Database },
  { title: 'Total Frames', value: '10.8B', icon: Camera },
  { title: 'Factories', value: '12', icon: Factory },
  { title: 'Workers', value: '210+', icon: Users },
]

const benchmarkData = [
  {
    name: 'Egocentric-100K',
    handVisibility: 92,
    activeManipulation: 88,
  },
  {
    name: 'Ego4D',
    handVisibility: 74,
    activeManipulation: 65,
  },
  {
    name: 'EPIC-KITCHENS-100',
    handVisibility: 69,
    activeManipulation: 58,
  },
]

const hierarchyData = [
  {
    id: 'factory001',
    label: 'factory001',
    type: 'factory',
    children: [
      {
        id: 'worker001',
        label: 'worker001',
        type: 'worker',
        children: [
          {
            id: 'worker001-part000',
            label: 'part000.tar',
            type: 'file',
            meta: {
              duration: '00:42:10',
              fps: 30,
              resolution: '1920x1080',
              size_bytes: 4831838208,
            },
          },
          {
            id: 'worker001-part001',
            label: 'part001.tar',
            type: 'file',
            meta: {
              duration: '00:39:45',
              fps: 30,
              resolution: '1920x1080',
              size_bytes: 4511821824,
            },
          },
        ],
      },
      {
        id: 'worker002',
        label: 'worker002',
        type: 'worker',
        children: [
          {
            id: 'worker002-part000',
            label: 'part000.tar',
            type: 'file',
            meta: {
              duration: '00:46:02',
              fps: 30,
              resolution: '1920x1080',
              size_bytes: 5120425984,
            },
          },
          {
            id: 'worker002-part001',
            label: 'part001.tar',
            type: 'file',
            meta: {
              duration: '00:41:18',
              fps: 30,
              resolution: '1920x1080',
              size_bytes: 4692860928,
            },
          },
        ],
      },
    ],
  },
]

const quickstartTabs = [
  {
    id: 'full',
    label: 'Load Full Dataset',
    code: `from datasets import load_dataset\n\n# Streams all splits\ndataset = load_dataset("builddotai/Egocentric-100K", streaming=True)\nprint(next(iter(dataset["train"])))`,
  },
  {
    id: 'factory',
    label: 'Load Specific Factory',
    code: `from datasets import load_dataset\n\nfactory_id = "factory001"\ndataset = load_dataset(\n    "builddotai/Egocentric-100K",\n    split="train",\n    streaming=True\n).filter(lambda x: x["factory_id"] == factory_id)\n\nprint(next(iter(dataset)))`,
  },
  {
    id: 'worker',
    label: 'Load Specific Worker',
    code: `from datasets import load_dataset\n\nworker_id = "worker002"\ndataset = load_dataset(\n    "builddotai/Egocentric-100K",\n    split="train",\n    streaming=True\n).filter(lambda x: x["worker_id"] == worker_id)\n\nprint(next(iter(dataset)))`,
  },
]

const bibtex = `@dataset{build_ai_egocentric100k_2026,
  author    = {Build AI},
  title     = {Egocentric-100K: 100K Hours of Egocentric Factory Video},
  year      = {2026},
  publisher = {Hugging Face},
  url       = {https://huggingface.co/datasets/builddotai/Egocentric-100K}
}`

const intrinsics = {
  camera_model: 'opencv_kannala_brandt',
  width: 1920,
  height: 1080,
  intrinsics: {
    fx: 1024.72,
    fy: 1022.98,
    cx: 956.31,
    cy: 543.26,
  },
  distortion: {
    k1: -0.0171,
    k2: 0.0098,
    k3: -0.0016,
    k4: 0.00012,
  },
}

function Section({ title, subtitle, children }) {
  return (
    <section className="section-card">
      <header className="section-header">
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </header>
      {children}
    </section>
  )
}

Section.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  children: PropTypes.node.isRequired,
}

Section.defaultProps = {
  subtitle: '',
}

function StatCard({ title, value, Icon }) {
  return (
    <article className="stat-card">
      <div className="stat-title-wrap">
        <Icon size={16} color={palette.tealDark} />
        <p className="stat-title">{title}</p>
      </div>
      <p className="stat-value">{value}</p>
    </article>
  )
}

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  Icon: PropTypes.elementType.isRequired,
}

function CopyableCodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="code-wrap">
      <div className="code-head">
        <span>{language}</span>
        <button type="button" onClick={onCopy} className="copy-btn">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}

CopyableCodeBlock.propTypes = {
  code: PropTypes.string.isRequired,
  language: PropTypes.string.isRequired,
}

function TreeNode({ node, level }) {
  const [open, setOpen] = useState(level < 1)
  const hasChildren = Array.isArray(node.children) && node.children.length > 0

  return (
    <div className="tree-node" style={{ marginLeft: `${level * 12}px` }}>
      <button
        type="button"
        className="tree-node-main"
        onClick={() => hasChildren && setOpen((prev) => !prev)}
      >
        {hasChildren ? (
          open ? <ChevronDown size={16} /> : <ChevronRight size={16} />
        ) : (
          <FileArchive size={16} />
        )}
        <span>{node.label}</span>
      </button>

      {node.meta ? (
        <div className="meta-grid">
          <span>duration: {node.meta.duration}</span>
          <span>fps: {node.meta.fps}</span>
          <span>resolution: {node.meta.resolution}</span>
          <span>size_bytes: {node.meta.size_bytes.toLocaleString()}</span>
        </div>
      ) : null}

      {hasChildren && open
        ? node.children.map((child) => (
            <TreeNode key={child.id} node={child} level={level + 1} />
          ))
        : null}
    </div>
  )
}

TreeNode.propTypes = {
  node: PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    children: PropTypes.array,
    meta: PropTypes.shape({
      duration: PropTypes.string,
      fps: PropTypes.number,
      resolution: PropTypes.string,
      size_bytes: PropTypes.number,
    }),
  }).isRequired,
  level: PropTypes.number,
}

TreeNode.defaultProps = {
  level: 0,
}

function QuickstartTabs({ tabs }) {
  const [active, setActive] = useState(tabs[0]?.id)
  const activeTab = useMemo(
    () => tabs.find((tab) => tab.id === active) || tabs[0],
    [tabs, active],
  )

  return (
    <div>
      <div className="tab-row" role="tablist" aria-label="Researcher quickstart tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            className={`tab-btn ${active === tab.id ? 'active' : ''}`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <CopyableCodeBlock code={activeTab.code} language="python" />
    </div>
  )
}

QuickstartTabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      code: PropTypes.string.isRequired,
    }),
  ).isRequired,
}

function App() {
  const intrinsicsJson = JSON.stringify(intrinsics, null, 2)

  return (
    <div className="app-shell">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif; background: ${palette.bg}; color: ${palette.text}; }
        .app-shell { min-height: 100vh; }
        .container { max-width: 1120px; margin: 0 auto; padding: 24px 16px 56px; }
        .hero { background: ${palette.navy}; color: #eef4ff; border-radius: 16px; padding: 20px 18px; margin-bottom: 18px; border: 1px solid #1f315f; }
        .hero h1 { margin: 4px 0 8px; font-size: 1.8rem; line-height: 1.15; }
        .hero .kicker { margin: 0; color: #94a7d7; font-size: 0.88rem; letter-spacing: 0.04em; text-transform: uppercase; }
        .hero .tagline { margin: 0; color: #dbe8ff; font-size: 0.98rem; }
        .stats-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
        .stat-card { background: ${palette.card}; border: 1px solid ${palette.border}; border-radius: 14px; padding: 14px; }
        .stat-title-wrap { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
        .stat-title { margin: 0; font-size: 0.85rem; color: ${palette.muted}; }
        .stat-value { margin: 0; font-size: 1.45rem; font-weight: 700; color: ${palette.text}; }
        .section-card { background: ${palette.card}; border: 1px solid ${palette.border}; border-radius: 16px; padding: 16px; margin-top: 14px; }
        .section-header h2 { margin: 0; font-size: 1.15rem; }
        .section-header p { margin: 6px 0 12px; color: ${palette.muted}; font-size: 0.92rem; }
        .chart-wrap { width: 100%; height: 320px; }
        .tree-node { margin-top: 8px; }
        .tree-node-main { width: 100%; border: 1px solid ${palette.border}; border-radius: 10px; background: #f8fbff; display: flex; align-items: center; gap: 8px; padding: 9px 10px; text-align: left; color: ${palette.text}; }
        .tree-node-main:hover { border-color: #9ec9f0; }
        .meta-grid { margin-top: 8px; border: 1px solid ${palette.border}; border-radius: 10px; padding: 8px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 10px; color: ${palette.muted}; font-size: 0.8rem; }
        .tab-row { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; }
        .tab-btn { border: 1px solid ${palette.border}; background: #f8fbff; color: ${palette.text}; padding: 8px 10px; border-radius: 10px; font-size: 0.85rem; }
        .tab-btn.active { background: #e8fcf9; border-color: #75d6cb; color: #0f5f58; }
        .code-wrap { border: 1px solid ${palette.border}; border-radius: 12px; overflow: hidden; }
        .code-head { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; background: #f5f8fd; border-bottom: 1px solid ${palette.border}; font-size: 0.82rem; color: ${palette.muted}; }
        .copy-btn { border: 1px solid ${palette.border}; background: white; color: ${palette.text}; border-radius: 8px; padding: 4px 8px; display: inline-flex; gap: 6px; align-items: center; }
        pre { margin: 0; overflow-x: auto; background: #101829; color: #ebf0ff; padding: 12px; font-size: 0.82rem; line-height: 1.5; }
        .footer { margin-top: 18px; color: ${palette.muted}; font-size: 0.9rem; display: flex; gap: 12px; flex-wrap: wrap; }
        .footer a { display: inline-flex; align-items: center; gap: 6px; color: ${palette.tealDark}; text-decoration: none; font-weight: 600; }
        .footer a:hover { text-decoration: underline; }
        @media (min-width: 860px) {
          .container { padding: 28px 22px 64px; }
          .hero { padding: 24px 24px; }
          .hero h1 { font-size: 2rem; }
          .stats-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
          .section-card { padding: 18px; }
        }
      `}</style>

      <main className="container">
        <header className="hero">
          <p className="kicker">Build AI</p>
          <h1>Egocentric-100K Explorer</h1>
          <p className="tagline">100K Hours. 10.8B Frames. Real Factories. Real Workers.</p>
        </header>

        <section className="stats-grid" aria-label="Dataset stats">
          {stats.map((item) => (
            <StatCard key={item.title} title={item.title} value={item.value} Icon={item.icon} />
          ))}
        </section>

        <Section
          title="Benchmark Comparison"
          subtitle="Egocentric-100K leads in hand visibility and active manipulation density."
        >
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={benchmarkData} margin={{ top: 10, right: 12, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} interval={0} angle={-8} textAnchor="end" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="handVisibility" name="Hand Visibility %" fill={palette.teal} radius={[6, 6, 0, 0]} />
                <Bar
                  dataKey="activeManipulation"
                  name="Active Manipulation Density"
                  fill={palette.navy}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Section>

        <Section
          title="Dataset Hierarchy Explorer"
          subtitle="Collapsible tree view from factory to worker shard files."
        >
          {hierarchyData.map((node) => (
            <TreeNode key={node.id} node={node} />
          ))}
        </Section>

        <Section
          title="Researcher Quickstart"
          subtitle="Three common loading patterns to get from zero to experiment fast."
        >
          <QuickstartTabs tabs={quickstartTabs} />
        </Section>

        <Section title="BibTeX Citation" subtitle="Copy directly into your paper or project repository.">
          <CopyableCodeBlock code={bibtex} language="bibtex" />
        </Section>

        <Section title="Camera Intrinsics" subtitle="OpenCV Kannala-Brandt model metadata.">
          <CopyableCodeBlock code={intrinsicsJson} language="json" />
        </Section>

        <footer className="footer">
          <a href="https://huggingface.co/datasets/builddotai/Egocentric-100K" target="_blank" rel="noreferrer">
            HuggingFace Dataset
            <ExternalLink size={14} />
          </a>
          <a href="https://build.ai" target="_blank" rel="noreferrer">
            Build AI
            <ExternalLink size={14} />
          </a>
        </footer>
      </main>
    </div>
  )
}

export default App
