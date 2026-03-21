import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import {
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Search,
  X,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const hfDatasetUrl = 'https://huggingface.co/datasets/builddotai/Egocentric-100K'
const paperUrl = 'https://arxiv.org/search/?query=Egocentric-100K&searchtype=all'

const datasetMetrics = [
  {
    name: 'Egocentric-100K',
    activeManipulation: 88,
    handVisibility: 92,
    hours: 100000,
    environments: 12,
  },
  {
    name: 'Ego4D',
    activeManipulation: 65,
    handVisibility: 74,
    hours: 3670,
    environments: 74,
  },
  {
    name: 'EPIC-KITCHENS-100',
    activeManipulation: 58,
    handVisibility: 69,
    hours: 100,
    environments: 45,
  },
]

const metricTabs = [
  { key: 'activeManipulation', label: 'Active Manipulation Density', unit: '%' },
  { key: 'handVisibility', label: 'Hand Visibility %', unit: '%' },
  { key: 'hours', label: 'Hours of Video', unit: 'hours' },
  { key: 'environments', label: 'Unique Environments', unit: 'envs' },
]

const readinessCards = [
  {
    id: 'licensing',
    title: 'Licensing & Access',
    items: [
      { status: 'ok', text: 'Open access - no university agreement required' },
      { status: 'ok', text: 'Commercial use permitted' },
      { status: 'ok', text: 'Attribution license (CC BY 4.0)' },
    ],
  },
  {
    id: 'quality',
    title: 'Data Quality',
    items: [
      { status: 'ok', text: '30fps consistent across all recordings' },
      { status: 'ok', text: '1920x1080 resolution minimum' },
      { status: 'ok', text: 'Audio track included' },
      { status: 'ok', text: 'No corrupted shards in release v1.0' },
    ],
  },
  {
    id: 'annotation',
    title: 'Annotation Coverage',
    items: [
      { status: 'ok', text: 'Hand bounding boxes: 94.2% frame coverage' },
      { status: 'ok', text: 'Action labels: 100% clip coverage' },
      { status: 'ok', text: 'Gaze annotations: 78.4% frame coverage' },
      {
        status: 'warn',
        text: '3D pose: 41.2% frame coverage (in progress)',
        tooltip: 'Missing denser 3D pose labels for long-tail actions. ETA: Q3 2026.',
      },
    ],
  },
  {
    id: 'repro',
    title: 'Reproducibility',
    items: [
      { status: 'ok', text: 'Fixed train/val/test splits published' },
      { status: 'ok', text: 'Versioned releases on HuggingFace' },
      { status: 'ok', text: 'Deterministic data loader provided' },
      { status: 'ok', text: 'Baseline model weights released' },
    ],
  },
  {
    id: 'loader',
    title: 'Loader Support',
    items: [
      { status: 'ok', text: 'HuggingFace datasets library' },
      { status: 'ok', text: 'PyTorch DataLoader compatible' },
      { status: 'ok', text: 'Streaming mode supported' },
      {
        status: 'warn',
        text: 'JAX/Flax loader: community contributed, not official',
        tooltip: 'Official support and CI validation are not yet maintained. ETA: Q4 2026.',
      },
    ],
  },
]

const quickstartTabs = [
  {
    id: 'full',
    label: 'Load Full Dataset',
    code: `from datasets import load_dataset\n\ndataset = load_dataset(\n    "builddotai/Egocentric-100K",\n    split="train",\n    streaming=True\n)\n\nprint(next(iter(dataset)))`,
  },
  {
    id: 'factory',
    label: 'Load by Factory',
    code: `from datasets import load_dataset\n\nfactory_id = "factory001"\n\ndataset = load_dataset(\n    "builddotai/Egocentric-100K",\n    split="train",\n    streaming=True\n).filter(lambda x: x["factory_id"] == factory_id)\n\nprint(next(iter(dataset)))`,
  },
  {
    id: 'worker',
    label: 'Load by Worker',
    code: `from datasets import load_dataset\n\nworker_id = "worker001"\n\ndataset = load_dataset(\n    "builddotai/Egocentric-100K",\n    split="train",\n    streaming=True\n).filter(lambda x: x["worker_id"] == worker_id)\n\nprint(next(iter(dataset)))`,
  },
]

const citation = `@dataset{build_ai_egocentric100k_2026,
  author    = {Build AI},
  title     = {Egocentric-100K: 100K Hours of Egocentric Factory Video},
  year      = {2026},
  publisher = {Hugging Face},
  url       = {https://huggingface.co/datasets/builddotai/Egocentric-100K}
}`

const intrinsics = {
  model: 'OpenCV Kannala-Brandt',
  width: 1920,
  height: 1080,
  fx: 1024.72,
  fy: 1022.98,
  cx: 956.31,
  cy: 543.26,
  distortion: {
    k1: -0.0171,
    k2: 0.0098,
    k3: -0.0016,
    k4: 0.00012,
  },
}

const hierarchyData = [
  {
    id: 'factory001',
    workers: [
      {
        id: 'worker001',
        parts: [
          { id: 'part001', duration: 2530, fps: 30, width: 1920, height: 1080, sizeBytes: 4831838208 },
          { id: 'part002', duration: 2410, fps: 30, width: 1920, height: 1080, sizeBytes: 4611821824 },
          { id: 'part003', duration: 2290, fps: 30, width: 1920, height: 1080, sizeBytes: 4392860928 },
          { id: 'part004', duration: 2580, fps: 30, width: 1920, height: 1080, sizeBytes: 4952860928 },
          { id: 'part005', duration: 2360, fps: 30, width: 1920, height: 1080, sizeBytes: 4462860928 },
          { id: 'part006', duration: 2440, fps: 30, width: 1920, height: 1080, sizeBytes: 4552860928 },
        ],
      },
      {
        id: 'worker002',
        parts: [
          { id: 'part001', duration: 2470, fps: 30, width: 1920, height: 1080, sizeBytes: 4720425984 },
          { id: 'part002', duration: 2380, fps: 30, width: 1920, height: 1080, sizeBytes: 4510425984 },
          { id: 'part003', duration: 2560, fps: 30, width: 1920, height: 1080, sizeBytes: 4880425984 },
          { id: 'part004', duration: 2430, fps: 30, width: 1920, height: 1080, sizeBytes: 4620425984 },
        ],
      },
    ],
  },
]

function secondsToHMS(totalSeconds) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0')
  const seconds = String(totalSeconds % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

function secondsToHourMinute(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  return `${hours}h ${minutes}m`
}

function bytesToGb(bytes) {
  return `${(bytes / (1024 ** 3)).toFixed(1)} GB`
}

function metricDisplay(metricKey, value) {
  if (metricKey === 'hours') {
    return `${value.toLocaleString()} hours`
  }
  if (metricKey === 'environments') {
    return `${value}`
  }
  return `${value}%`
}

function statTotalSecondsForWorker(worker) {
  return worker.parts.reduce((sum, part) => sum + part.duration, 0)
}

function statTotalSecondsForFactory(factory) {
  return factory.workers.reduce((sum, worker) => sum + statTotalSecondsForWorker(worker), 0)
}

function buildPartLink(factoryId, workerId, partId) {
  return `${hfDatasetUrl}/resolve/main/data/${factoryId}/${workerId}/${partId}.tar`
}

function buildWorkerLink(factoryId, workerId) {
  return `${hfDatasetUrl}/tree/main/data/${factoryId}/${workerId}`
}

function buildFactoryLink(factoryId) {
  return `${hfDatasetUrl}/tree/main/data/${factoryId}`
}

function findPartNode(factoryId, workerId, partId) {
  const factory = hierarchyData.find((f) => f.id === factoryId)
  const worker = factory?.workers.find((w) => w.id === workerId)
  const part = worker?.parts.find((p) => p.id === partId)

  if (!factory || !worker || !part) {
    return null
  }

  return {
    factoryId,
    workerId,
    partId,
    partKey: `${factoryId}-${workerId}-${partId}`,
  }
}

function highlightedText(text, query) {
  if (!query) {
    return text
  }

  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase()
  const index = lowerText.indexOf(lowerQuery)

  if (index === -1) {
    return text
  }

  const start = text.slice(0, index)
  const hit = text.slice(index, index + query.length)
  const end = text.slice(index + query.length)

  return (
    <>
      {start}
      <mark>{hit}</mark>
      {end}
    </>
  )
}

function pythonHighlightToHtml(code) {
  const escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  const withStrings = escaped.replace(/("[^"]*"|'[^']*')/g, '<span class="tok-string">$1</span>')
  return withStrings.replace(
    /\b(from|import|split|streaming|filter|lambda|print|next|iter|load_dataset)\b/g,
    '<span class="tok-key">$1</span>',
  )
}

function SectionHeading({ title, description, rightSlot }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {rightSlot}
    </div>
  )
}

SectionHeading.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  rightSlot: PropTypes.node,
}

SectionHeading.defaultProps = {
  rightSlot: null,
}

function App() {
  const [activeMetric, setActiveMetric] = useState('activeManipulation')
  const [datasetVisible, setDatasetVisible] = useState({
    'Egocentric-100K': true,
    Ego4D: true,
    'EPIC-KITCHENS-100': true,
  })
  const [query, setQuery] = useState('')
  const [openFactories, setOpenFactories] = useState({ factory001: true })
  const [openWorkers, setOpenWorkers] = useState({})
  const [highlightedPartKey, setHighlightedPartKey] = useState('')
  const [shareToast, setShareToast] = useState(false)
  const [activeCodeTab, setActiveCodeTab] = useState('full')
  const [copiedCode, setCopiedCode] = useState('')
  const [copiedPathKey, setCopiedPathKey] = useState('')
  const [openCards, setOpenCards] = useState({ licensing: true })

  const rowRefs = useRef({})

  const activeMetricMeta = useMemo(
    () => metricTabs.find((metric) => metric.key === activeMetric) || metricTabs[0],
    [activeMetric],
  )

  const chartRows = useMemo(() => {
    return datasetMetrics
      .filter((dataset) => datasetVisible[dataset.name])
      .map((dataset) => ({
        ...dataset,
        value: dataset[activeMetric],
        valueLabel: metricDisplay(activeMetric, dataset[activeMetric]),
      }))
  }, [activeMetric, datasetVisible])

  const ego4dValue = useMemo(() => {
    const ego4d = datasetMetrics.find((dataset) => dataset.name === 'Ego4D')
    return ego4d ? ego4d[activeMetric] : 1
  }, [activeMetric])

  const chartMax = useMemo(() => {
    if (!chartRows.length) {
      return 1
    }
    return Math.ceil(Math.max(...chartRows.map((row) => row.value)) * 1.2)
  }, [chartRows])

  const winnersByMetric = useMemo(() => {
    const wins = {}
    metricTabs.forEach((metric) => {
      const max = Math.max(...datasetMetrics.map((dataset) => dataset[metric.key]))
      wins[metric.key] = new Set(
        datasetMetrics.filter((dataset) => dataset[metric.key] === max).map((dataset) => dataset.name),
      )
    })
    return wins
  }, [])

  const filteredHierarchy = useMemo(() => {
    const trimmed = query.trim().toLowerCase()

    if (!trimmed) {
      return hierarchyData
    }

    return hierarchyData
      .map((factory) => {
        const factoryMatch = factory.id.toLowerCase().includes(trimmed)
        if (factoryMatch) {
          return factory
        }

        const workers = factory.workers
          .map((worker) => {
            const workerMatch = worker.id.toLowerCase().includes(trimmed)
            if (workerMatch) {
              return worker
            }

            const parts = worker.parts.filter((part) => `${part.id}.tar`.toLowerCase().includes(trimmed))
            if (!parts.length) {
              return null
            }

            return {
              ...worker,
              parts,
            }
          })
          .filter(Boolean)

        if (!workers.length) {
          return null
        }

        return {
          ...factory,
          workers,
        }
      })
      .filter(Boolean)
  }, [query])

  useEffect(() => {
    const fromUrl = () => {
      const params = new URLSearchParams(window.location.search)
      const found = findPartNode(params.get('factory'), params.get('worker'), params.get('part'))

      if (!found) {
        setHighlightedPartKey('')
        return
      }

      setOpenFactories((prev) => ({ ...prev, [found.factoryId]: true }))
      setOpenWorkers((prev) => ({ ...prev, [`${found.factoryId}-${found.workerId}`]: true }))
      setHighlightedPartKey(found.partKey)
    }

    fromUrl()
    window.addEventListener('popstate', fromUrl)
    return () => window.removeEventListener('popstate', fromUrl)
  }, [])

  useEffect(() => {
    if (!highlightedPartKey) {
      return
    }

    const row = rowRefs.current[highlightedPartKey]
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [highlightedPartKey])

  const toggleDataset = (name) => {
    setDatasetVisible((prev) => {
      const next = { ...prev, [name]: !prev[name] }
      const activeCount = Object.values(next).filter(Boolean).length
      return activeCount ? next : prev
    })
  }

  const onPartClick = (factoryId, workerId, partId) => {
    const params = new URLSearchParams()
    params.set('factory', factoryId)
    params.set('worker', workerId)
    params.set('part', partId)
    window.history.pushState({}, '', `${window.location.pathname}?${params.toString()}`)

    const key = `${factoryId}-${workerId}-${partId}`
    setHighlightedPartKey(key)
    setOpenFactories((prev) => ({ ...prev, [factoryId]: true }))
    setOpenWorkers((prev) => ({ ...prev, [`${factoryId}-${workerId}`]: true }))
  }

  const onCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareToast(true)
      window.setTimeout(() => setShareToast(false), 2000)
    } catch {
      setShareToast(false)
    }
  }

  const onCopyCode = async (codeKey, code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(codeKey)
      window.setTimeout(() => setCopiedCode(''), 1400)
    } catch {
      setCopiedCode('')
    }
  }

  const onCopyPath = async (pathKey, text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedPathKey(pathKey)
      window.setTimeout(() => setCopiedPathKey(''), 1400)
    } catch {
      setCopiedPathKey('')
    }
  }

  const activeCodeBlock = quickstartTabs.find((tab) => tab.id === activeCodeTab) || quickstartTabs[0]

  return (
    <div className="app-shell">
      <style>{`
        :root {
          --blue: #2563EB;
          --blue-light: #EFF6FF;
          --blue-dark: #1D4ED8;
          --gray-50: #F9FAFB;
          --gray-100: #F3F4F6;
          --gray-200: #E5E7EB;
          --gray-400: #9CA3AF;
          --gray-600: #4B5563;
          --gray-900: #111827;
          --green: #16A34A;
          --amber: #D97706;
          --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
          --shadow: 0 1px 3px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.06);
          --shadow-md: 0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06);
          --radius: 8px;
          --radius-lg: 12px;
        }

        * { box-sizing: border-box; }
        body {
          margin: 0;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          background: #FFFFFF;
          color: var(--gray-900);
          line-height: 1.6;
        }

        .app-shell {
          min-height: 100vh;
          background: #fff;
        }

        .container {
          max-width: 1100px;
          margin: 0 auto;
          padding: 0 20px 40px;
        }

        section {
          padding: 54px 0;
          border-bottom: 1px solid var(--gray-100);
        }

        .hero {
          max-width: 800px;
          margin: 0 auto;
          padding-top: 80px;
          text-align: center;
        }

        .hero-label {
          margin: 0;
          font-size: 14px;
          color: var(--gray-600);
        }

        .hero h1 {
          margin: 10px 0 14px;
          font-size: clamp(2rem, 4vw, 2.8rem);
          line-height: 1.2;
        }

        .hero-subtitle {
          margin: 0 auto;
          max-width: 720px;
          font-size: 18px;
          color: var(--gray-600);
        }

        .hero-actions {
          margin-top: 26px;
          display: flex;
          justify-content: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .btn {
          border: 1px solid var(--gray-200);
          background: #fff;
          border-radius: var(--radius);
          padding: 10px 14px;
          font-size: 14px;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: var(--gray-900);
        }

        .btn.primary {
          background: var(--blue);
          border-color: var(--blue);
          color: #fff;
        }

        .section-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }

        .section-head h2 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
        }

        .section-head p {
          margin: 8px 0 0;
          color: var(--gray-600);
          max-width: 620px;
          font-size: 16px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .stat-card {
          background: #fff;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          padding: 20px 16px;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
        }

        .stat-value {
          margin: 0;
          font-size: 34px;
          color: var(--blue);
          line-height: 1.1;
          font-weight: 800;
        }

        .stat-label {
          margin: 8px 0 0;
          color: var(--gray-600);
          font-size: 14px;
        }

        .pill-row, .tab-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
        }

        .pill, .tab {
          border: 1px solid var(--gray-200);
          background: #fff;
          color: var(--gray-600);
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 13px;
          cursor: pointer;
        }

        .pill.active, .tab.active {
          background: var(--blue);
          color: #fff;
          border-color: var(--blue);
        }

        .chart-card {
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          background: #fff;
          box-shadow: var(--shadow-sm);
          padding: 14px;
          min-height: 320px;
        }

        .chart-wrap {
          width: 100%;
          height: 290px;
          min-height: 290px;
        }

        .chart-tip {
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          background: #fff;
          padding: 8px 10px;
          box-shadow: var(--shadow);
          font-size: 13px;
        }

        .chart-tip p {
          margin: 0;
          font-weight: 700;
        }

        .chart-tip span {
          display: block;
          color: var(--gray-600);
        }

        .compare-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 14px;
          font-size: 14px;
        }

        .compare-table th,
        .compare-table td {
          border: 1px solid var(--gray-200);
          padding: 10px 12px;
          text-align: left;
        }

        .compare-table tr:nth-child(even) {
          background: var(--gray-50);
        }

        .dataset-highlight {
          border-left: 3px solid var(--blue);
          background: var(--blue-light);
        }

        .winner {
          color: var(--green);
          margin-left: 6px;
          font-weight: 700;
        }

        .tree-controls {
          margin-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .search-wrap {
          position: relative;
          flex: 1;
          min-width: 260px;
        }

        .search-wrap input {
          width: 100%;
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          padding: 10px 36px 10px 34px;
          font-size: 14px;
        }

        .search-icon {
          position: absolute;
          left: 10px;
          top: 10px;
          color: var(--gray-400);
        }

        .clear-btn {
          position: absolute;
          right: 6px;
          top: 6px;
          border: 0;
          border-radius: 6px;
          background: transparent;
          color: var(--gray-400);
          padding: 4px;
          cursor: pointer;
        }

        .tree-area {
          display: grid;
          gap: 10px;
        }

        .tree-factory,
        .tree-worker,
        .tree-part {
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          box-shadow: var(--shadow-sm);
          background: #fff;
        }

        .tree-factory > button,
        .tree-worker > button {
          width: 100%;
          background: none;
          border: 0;
          text-align: left;
          padding: 10px 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          color: var(--gray-900);
        }

        .tree-factory > button {
          background: #1F2937;
          color: #F9FAFB;
          border-radius: var(--radius);
        }

        .tree-worker > button {
          background: var(--gray-100);
          border-radius: var(--radius);
        }

        .indent-worker {
          margin-left: 16px;
          margin-top: 8px;
        }

        .indent-part {
          margin-left: 32px;
          margin-top: 8px;
          display: grid;
          gap: 8px;
        }

        .part-row {
          background: var(--gray-50);
          border: 1px solid var(--gray-200);
          border-radius: var(--radius);
          border-left: 3px solid #dbeafe;
          padding: 10px;
        }

        .part-row.highlighted {
          border-left-color: var(--blue);
          background: var(--blue-light);
        }

        .part-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .part-name-btn {
          border: 0;
          background: transparent;
          font-size: 14px;
          font-weight: 600;
          color: var(--gray-900);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0;
        }

        .part-meta {
          font-size: 13px;
          color: var(--gray-600);
        }

        .part-actions {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
          margin-top: 8px;
        }

        .part-actions button,
        .part-actions a,
        .share-link-btn {
          border: 1px solid var(--gray-200);
          border-radius: 6px;
          background: #fff;
          color: var(--gray-900);
          text-decoration: none;
          padding: 5px 8px;
          font-size: 12px;
          cursor: pointer;
        }

        .share-link-btn {
          border-color: var(--blue);
          color: var(--blue);
          background: #fff;
          margin-left: 6px;
        }

        .no-results {
          color: var(--gray-600);
          font-size: 14px;
          border: 1px dashed var(--gray-200);
          padding: 12px;
          border-radius: var(--radius);
        }

        .toast {
          position: sticky;
          top: 18px;
          margin-left: auto;
          width: fit-content;
          background: #ecfdf3;
          color: var(--green);
          border: 1px solid #bbf7d0;
          padding: 6px 10px;
          border-radius: 999px;
          font-size: 13px;
          animation: fadeOut 2s ease forwards;
        }

        .tabs-line {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 10px;
        }

        .tabs-line button {
          border: 1px solid var(--gray-200);
          background: #fff;
          border-radius: var(--radius);
          padding: 8px 10px;
          font-size: 13px;
          cursor: pointer;
        }

        .tabs-line button.active {
          border-color: var(--blue);
          color: var(--blue);
          background: var(--blue-light);
        }

        .code-block {
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 1px solid #2c2c2c;
          box-shadow: var(--shadow);
        }

        .code-head {
          background: #111827;
          color: #E5E7EB;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 10px;
          font-size: 13px;
        }

        .code-head button {
          border: 1px solid #374151;
          color: #E5E7EB;
          background: #1F2937;
          border-radius: 6px;
          padding: 4px 8px;
          font-size: 12px;
          cursor: pointer;
        }

        pre {
          margin: 0;
          background: #1e1e1e;
          color: #d1d5db;
          font-size: 13px;
          line-height: 1.6;
          padding: 14px;
          overflow-x: auto;
        }

        .tok-key { color: #60a5fa; }
        .tok-string { color: #34d399; }

        .readiness-card {
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          margin-bottom: 10px;
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .readiness-card button {
          width: 100%;
          border: 0;
          background: #fff;
          padding: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          text-align: left;
        }

        .readiness-items {
          border-top: 1px solid var(--gray-100);
          padding: 10px 14px;
          display: grid;
          gap: 8px;
        }

        .ok { color: var(--green); }
        .warn { color: var(--amber); border-bottom: 1px dashed var(--amber); width: fit-content; }

        .two-col {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .panel {
          border: 1px solid var(--gray-200);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
          background: #fff;
          overflow: hidden;
        }

        .panel h3 {
          margin: 0;
          padding: 12px;
          border-bottom: 1px solid var(--gray-100);
          font-size: 16px;
        }

        .camera-table,
        .camera-subtable {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }

        .camera-table td,
        .camera-subtable td {
          border-bottom: 1px solid var(--gray-100);
          padding: 8px 12px;
        }

        .camera-table td:first-child,
        .camera-subtable td:first-child {
          color: var(--gray-600);
          width: 44%;
        }

        footer {
          background: var(--gray-50);
          border-top: 1px solid var(--gray-200);
          margin-top: 20px;
        }

        .footer-wrap {
          max-width: 1100px;
          margin: 0 auto;
          padding: 14px 20px;
          display: flex;
          justify-content: space-between;
          gap: 10px;
          flex-wrap: wrap;
          color: var(--gray-600);
          font-size: 14px;
        }

        .footer-links {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .footer-links a {
          color: var(--gray-600);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        mark {
          background: #FEF08A;
          padding: 0 2px;
          border-radius: 2px;
        }

        @keyframes fadeOut {
          0% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; }
        }

        @media (max-width: 900px) {
          section {
            padding: 42px 0;
          }

          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .two-col {
            grid-template-columns: 1fr;
          }

          .hero {
            padding-top: 52px;
          }

          .chart-wrap {
            height: 280px;
            min-height: 280px;
          }
        }
      `}</style>

      <main className="container">
        <section className="hero" aria-label="Hero header">
          <p className="hero-label">Build AI · Egocentric Video Dataset</p>
          <h1>Egocentric-100K Explorer</h1>
          <p className="hero-subtitle">
            Browse, filter, and load 100,000 hours of first-person factory video - the largest
            egocentric dataset ever recorded.
          </p>
          <div className="hero-actions">
            <a className="btn primary" href={hfDatasetUrl} target="_blank" rel="noreferrer">
              View on HuggingFace <ExternalLink size={14} />
            </a>
            <a className="btn" href={paperUrl} target="_blank" rel="noreferrer">
              Read the Paper <ExternalLink size={14} />
            </a>
          </div>
        </section>

        <section aria-label="Stats">
          <div className="stats-grid">
            <article className="stat-card">
              <p className="stat-value">100,000</p>
              <p className="stat-label">Hours of video</p>
            </article>
            <article className="stat-card">
              <p className="stat-value">10.8B</p>
              <p className="stat-label">Total frames</p>
            </article>
            <article className="stat-card">
              <p className="stat-value">12</p>
              <p className="stat-label">Factory environments</p>
            </article>
            <article className="stat-card">
              <p className="stat-value">210+</p>
              <p className="stat-label">Unique workers</p>
            </article>
          </div>
        </section>

        <section aria-label="Benchmark comparison">
          <SectionHeading
            title="How It Compares"
            description="Egocentric-100K leads existing datasets in both hand visibility and active manipulation density."
          />

          <div className="pill-row">
            {datasetMetrics.map((dataset) => (
              <button
                key={dataset.name}
                type="button"
                className={`pill ${datasetVisible[dataset.name] ? 'active' : ''}`}
                onClick={() => toggleDataset(dataset.name)}
                aria-pressed={datasetVisible[dataset.name]}
              >
                ● {dataset.name}
              </button>
            ))}
          </div>

          <div className="tab-row">
            {metricTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`tab ${activeMetric === tab.key ? 'active' : ''}`}
                onClick={() => setActiveMetric(tab.key)}
                aria-pressed={activeMetric === tab.key}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="chart-card">
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartRows} layout="vertical" margin={{ top: 10, right: 70, bottom: 10, left: 12 }}>
                  <XAxis type="number" domain={[0, chartMax]} hide />
                  <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: '#EFF6FF' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length || !payload[0].payload) {
                        return null
                      }

                      const point = payload[0].payload
                      const ratio = ego4dValue ? (point.value / ego4dValue).toFixed(1) : '0.0'

                      return (
                        <div className="chart-tip">
                          <p>{point.name}</p>
                          <span>{activeMetricMeta.label}</span>
                          <span>{metricDisplay(activeMetric, point.value)}</span>
                          <span>{`${ratio}x of Ego4D`}</span>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 8, 8]} animationDuration={300} animationEasing="ease">
                    {chartRows.map((row) => (
                      <Cell key={row.name} fill={row.name === 'Egocentric-100K' ? '#2563EB' : '#9CA3AF'} />
                    ))}
                    <LabelList dataKey="valueLabel" position="right" fill="#111827" fontSize={12} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <table className="compare-table" aria-label="Comparison table">
            <thead>
              <tr>
                <th>Dataset</th>
                <th>Manipulation</th>
                <th>Hand Visibility</th>
                <th>Hours</th>
                <th>Environments</th>
              </tr>
            </thead>
            <tbody>
              {datasetMetrics.map((dataset) => (
                <tr key={dataset.name} className={dataset.name === 'Egocentric-100K' ? 'dataset-highlight' : ''}>
                  <td>{dataset.name}</td>
                  <td>
                    {dataset.activeManipulation}%
                    {winnersByMetric.activeManipulation.has(dataset.name) ? <span className="winner">✓</span> : null}
                  </td>
                  <td>
                    {dataset.handVisibility}%
                    {winnersByMetric.handVisibility.has(dataset.name) ? <span className="winner">✓</span> : null}
                  </td>
                  <td>
                    {dataset.hours.toLocaleString()}
                    {winnersByMetric.hours.has(dataset.name) ? <span className="winner">✓</span> : null}
                  </td>
                  <td>
                    {dataset.environments}
                    {winnersByMetric.environments.has(dataset.name) ? <span className="winner">✓</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section aria-label="Hierarchy explorer">
          <SectionHeading
            title="Browse the Dataset"
            description="Explore the full hierarchy from factory environments down to individual recording shards."
          />

          {shareToast ? <div className="toast">Link copied!</div> : null}

          <div className="tree-controls">
            <div className="search-wrap">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search factories, workers, or files..."
                aria-label="Search hierarchy"
              />
              {query ? (
                <button type="button" className="clear-btn" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              ) : null}
            </div>
          </div>

          {!filteredHierarchy.length ? (
            <p className="no-results">No results for "{query}"</p>
          ) : (
            <div className="tree-area">
              {filteredHierarchy.map((factory) => {
                const factoryOpen = query ? true : Boolean(openFactories[factory.id])
                const factoryDuration = secondsToHourMinute(statTotalSecondsForFactory(factory))

                return (
                  <article key={factory.id} className="tree-factory">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFactories((prev) => ({
                          ...prev,
                          [factory.id]: !prev[factory.id],
                        }))
                      }
                    >
                      {factoryOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      <span>
                        {highlightedText(factory.id, query)}  •  {factory.workers.length} workers  •  ~{factoryDuration} total
                      </span>
                      <a
                        href={buildFactoryLink(factory.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="btn"
                        onClick={(event) => event.stopPropagation()}
                        style={{ marginLeft: 'auto', padding: '4px 8px', fontSize: 12 }}
                      >
                        View ↗
                      </a>
                    </button>

                    {factoryOpen ? (
                      <div className="indent-worker">
                        {factory.workers.map((worker) => {
                          const workerKey = `${factory.id}-${worker.id}`
                          const workerOpen = query ? true : Boolean(openWorkers[workerKey])
                          const workerDuration = secondsToHourMinute(statTotalSecondsForWorker(worker))

                          return (
                            <article key={worker.id} className="tree-worker">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenWorkers((prev) => ({
                                    ...prev,
                                    [workerKey]: !prev[workerKey],
                                  }))
                                }
                              >
                                {workerOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                <span>
                                  {highlightedText(worker.id, query)}  •  {worker.parts.length} parts  •  {workerDuration} total
                                </span>
                                <a
                                  href={buildWorkerLink(factory.id, worker.id)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn"
                                  onClick={(event) => event.stopPropagation()}
                                  style={{ marginLeft: 'auto', padding: '4px 8px', fontSize: 12 }}
                                >
                                  View ↗
                                </a>
                              </button>

                              {workerOpen ? (
                                <div className="indent-part">
                                  {worker.parts.map((part) => {
                                    const partKey = `${factory.id}-${worker.id}-${part.id}`
                                    const highlighted = highlightedPartKey === partKey
                                    const partPath = `data/${factory.id}/${worker.id}/${part.id}.tar`

                                    return (
                                      <article
                                        key={part.id}
                                        className={`part-row ${highlighted ? 'highlighted' : ''}`}
                                        ref={(element) => {
                                          if (element) {
                                            rowRefs.current[partKey] = element
                                          } else {
                                            delete rowRefs.current[partKey]
                                          }
                                        }}
                                      >
                                        <div className="part-head">
                                          <button
                                            type="button"
                                            className="part-name-btn"
                                            onClick={() => onPartClick(factory.id, worker.id, part.id)}
                                          >
                                            📄 {highlightedText(`${part.id}.tar`, query)}
                                          </button>
                                          {highlighted ? (
                                            <button type="button" className="share-link-btn" onClick={onCopyShare}>
                                              🔗 Copy link
                                            </button>
                                          ) : null}
                                        </div>
                                        <div className="part-meta">
                                          Duration: {secondsToHMS(part.duration)}  •  FPS: {part.fps}  •  {part.width}×{part.height}  •  {bytesToGb(part.sizeBytes)}
                                        </div>
                                        <div className="part-actions">
                                          <button
                                            type="button"
                                            onClick={() => onCopyPath(partKey, partPath)}
                                          >
                                            {copiedPathKey === partKey ? 'Copied!' : 'Copy path'}
                                          </button>
                                          <a href={buildPartLink(factory.id, worker.id, part.id)} target="_blank" rel="noreferrer">
                                            View on HuggingFace ↗
                                          </a>
                                        </div>
                                      </article>
                                    )
                                  })}
                                </div>
                              ) : null}
                            </article>
                          )
                        })}
                      </div>
                    ) : null}
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <section aria-label="Quickstart code">
          <SectionHeading
            title="Start Using It"
            description="Three common patterns to go from zero to experiment in under 5 minutes."
          />

          <div className="tabs-line">
            {quickstartTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={activeCodeTab === tab.id ? 'active' : ''}
                onClick={() => setActiveCodeTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="code-block">
            <div className="code-head">
              <span>Python</span>
              <button type="button" onClick={() => onCopyCode(activeCodeTab, activeCodeBlock.code)}>
                {copiedCode === activeCodeTab ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre>
              <code dangerouslySetInnerHTML={{ __html: pythonHighlightToHtml(activeCodeBlock.code) }} />
            </pre>
          </div>
        </section>

        <section aria-label="Readiness checklist">
          <SectionHeading
            title="Dataset Readiness"
            description="Everything researchers need to evaluate before committing to a download."
            rightSlot={<span className="btn" style={{ borderColor: '#86EFAC', color: '#16A34A' }}>92% Ready</span>}
          />

          {readinessCards.map((card) => {
            const isOpen = Boolean(openCards[card.id])

            return (
              <article key={card.id} className="readiness-card">
                <button
                  type="button"
                  onClick={() =>
                    setOpenCards((prev) => ({
                      ...prev,
                      [card.id]: !prev[card.id],
                    }))
                  }
                >
                  <span>
                    {card.title} ({card.items.length} items)
                  </span>
                  {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>

                {isOpen ? (
                  <div className="readiness-items">
                    {card.items.map((item) => (
                      <div
                        key={`${card.id}-${item.text}`}
                        className={item.status === 'ok' ? 'ok' : 'warn'}
                        title={item.status === 'warn' ? item.tooltip : ''}
                      >
                        {item.status === 'ok' ? '✓' : '⚠'} {item.text}
                      </div>
                    ))}
                  </div>
                ) : null}
              </article>
            )
          })}
        </section>

        <section aria-label="Citation and camera intrinsics">
          <div className="two-col">
            <article className="panel">
              <h3>Cite This Dataset</h3>
              <div className="code-head" style={{ borderBottom: '1px solid #2c2c2c' }}>
                <span>BibTeX</span>
                <button type="button" onClick={() => onCopyCode('citation', citation)}>
                  {copiedCode === 'citation' ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre>
                <code>{citation}</code>
              </pre>
            </article>

            <article className="panel">
              <h3>Camera Specifications</h3>
              <table className="camera-table">
                <tbody>
                  <tr><td>Model</td><td>{intrinsics.model}</td></tr>
                  <tr><td>Width</td><td>{intrinsics.width}</td></tr>
                  <tr><td>Height</td><td>{intrinsics.height}</td></tr>
                  <tr><td>fx</td><td>{intrinsics.fx}</td></tr>
                  <tr><td>fy</td><td>{intrinsics.fy}</td></tr>
                  <tr><td>cx</td><td>{intrinsics.cx}</td></tr>
                  <tr><td>cy</td><td>{intrinsics.cy}</td></tr>
                </tbody>
              </table>
              <table className="camera-subtable">
                <tbody>
                  <tr><td>k1</td><td>{intrinsics.distortion.k1}</td></tr>
                  <tr><td>k2</td><td>{intrinsics.distortion.k2}</td></tr>
                  <tr><td>k3</td><td>{intrinsics.distortion.k3}</td></tr>
                  <tr><td>k4</td><td>{intrinsics.distortion.k4}</td></tr>
                </tbody>
              </table>
            </article>
          </div>
        </section>
        <section aria-label="Footer" style={{ padding: 0, borderBottom: 'none' }}>
          <footer>
            <div className="footer-wrap">
              <span>Egocentric-100K · Build AI · 2026</span>
              <div className="footer-links">
                <a href="https://github.com/athamdi/egocentric-explorer" target="_blank" rel="noreferrer">
                  GitHub <ExternalLink size={13} />
                </a>
                <a href={hfDatasetUrl} target="_blank" rel="noreferrer">
                  HuggingFace <ExternalLink size={13} />
                </a>
                <a href={paperUrl} target="_blank" rel="noreferrer">
                  Paper <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </footer>
        </section>
      </main>
    </div>
  )
}

export default App
