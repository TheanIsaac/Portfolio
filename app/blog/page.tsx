import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Engineering Journal | Isaac Thean",
  description: "Technical write-ups covering machine learning systems, serverless AI architecture, and speech analysis.",
}

const articles = [
  {
    number: "01",
    category: "Machine learning / Autonomous fleets",
    title: "Predicting congestion in autonomous vehicle fleets",
    summary:
      "A temporal graph neural network (GCN + LSTM) that predicts lane-level delays across a road graph before queues form, trained in simulation and adapted to fleet data.",
    href: "/blog/predictive-delay-engine",
    tags: ["Graph Neural Networks", "LSTM", "Simulation"],
  },
  {
    number: "02",
    category: "Full-stack & AI / Serverless",
    title: "Kaizen: turning biometric data into adaptive workout plans",
    summary:
      "A serverless AWS Lambda, API Gateway, and DynamoDB app powered by GPT-5.4-mini JSON prompting and the WHOOP API, plus the story of releasing it on r/whoop.",
    href: "/blog/kaizen",
    tags: ["OpenAI API", "AWS Lambda", "DynamoDB", "WHOOP API"],
  },
  {
    number: "03",
    category: "Natural language & speech",
    title: "VocaPersona: inferring personality from natural speech",
    summary:
      "An experiment in replacing tedious interview personality tests with natural conversation, using a fine-tuned BERT encoder trained on generated response data.",
    href: "/blog/vocapersona",
    tags: ["PyTorch", "BERT", "React", "AWS"],
  },
]

export default function BlogIndexPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f3] pb-24 pt-24 text-[#192621] dark:bg-[#101714] dark:text-[#edf2ed]">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <Link
          href="/#portfolio"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#52645b] transition-colors hover:text-[#d25c3b] dark:text-[#aebdb4] dark:hover:text-[#f18a68]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to portfolio
        </Link>

        <header className="border-b border-[#d8ded8] pb-12 dark:border-[#35433b]">
          <div className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#c25435] dark:text-[#f18a68]">
            <span className="h-px w-8 bg-current" /> Engineering journal
          </div>
          <h1 className="text-4xl font-semibold leading-[1.08] sm:text-5xl">Technical microblogs</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-[#52645b] dark:text-[#b7c4bc]">
            Notes on why I built each project, how the architecture works, and what I learned along the way.
          </p>
        </header>

        <div className="divide-y divide-[#d8ded8] dark:divide-[#35433b]">
          {articles.map((article) => (
            <Link
              key={article.href}
              href={article.href}
              className="group block py-10 transition-colors"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="flex items-baseline gap-4">
                  <span className="text-xs font-semibold tracking-[0.12em] text-[#c25435] dark:text-[#f18a68]">
                    {article.number}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#65756c] dark:text-[#9eadA3]">
                    {article.category}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-[#a9482e] transition-transform group-hover:translate-x-0.5 dark:text-[#f18a68]">
                  Read article <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-semibold leading-snug transition-colors group-hover:text-[#a9482e] dark:group-hover:text-[#f18a68] sm:text-3xl">
                {article.title}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[#52645b] dark:text-[#b7c4bc]">
                {article.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-[#d8ded8] bg-[#eef2ee] px-2.5 py-0.5 text-xs text-[#34483c] dark:border-[#35433b] dark:bg-[#16201b] dark:text-[#cfe0d5]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
