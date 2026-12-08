import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowUpRight, Code, ExternalLink, MoveRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Kaizen: Turning Biometric Data into Adaptive Workout Plans | Isaac Thean",
  description:
    "A serverless AI workout generator built with AWS Lambda, DynamoDB, the WHOOP API, and structured JSON output from GPT-5.4-mini.",
}

export default function KaizenArticle() {
  return (
    <main className="min-h-screen bg-[#f4f8f5] pb-24 pt-24 text-[#12231a] dark:bg-[#0b1410] dark:text-[#eaf4ee]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Link
          href="/#portfolio"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#486053] transition-colors hover:text-[#15803d] dark:text-[#9eb8a9] dark:hover:text-[#4ade80]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to portfolio
        </Link>

        <header className="grid items-center gap-12 border-b border-[#cfe0d5] pb-14 dark:border-[#22382c] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-20">
          <div className="max-w-2xl">
            <div className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#15803d] dark:text-[#4ade80]">
              <span className="h-px w-8 bg-current" /> Engineering journal / Full-stack &amp; AI
            </div>
            <h1 className="text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
              Kaizen: turning biometric data into adaptive workout plans
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#486053] dark:text-[#a8c2b3]">
              A serverless AI workout generator that connects to the WHOOP API, parses JSON plans from GPT-5.4-mini,
              and adjusts training load as recovery and fitness metrics change.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm font-medium">
              <a
                href="https://isaac-thean-whoop.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#15803d] transition-colors hover:text-[#16a34a] dark:text-[#4ade80] dark:hover:text-[#86efac]"
              >
                Live prototype <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/TheanIsaac/Kaizen-ji"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#486053] transition-colors hover:text-[#12231a] dark:text-[#9eb8a9] dark:hover:text-[#eaf4ee]"
              >
                Source code <Code className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            aria-label="Diagram showing WHOOP biometric signals flowing into a serverless JSON workout generator and adaptive 7-day roadmap"
            role="img"
            className="relative flex min-h-[330px] flex-col justify-between overflow-hidden border border-[#cfe0d5] bg-[#e4f1e8] p-6 dark:border-[#22382c] dark:bg-[#12221a] sm:min-h-[390px] sm:p-8"
          >
            <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(22,163,74,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(22,163,74,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
            <div className="relative flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#486053] dark:text-[#a8c2b3]">
              <span>Biometric feedback loop</span>
              <span className="border border-[#16a34a]/40 bg-[#f4f8f5] px-2 py-0.5 text-[#15803d] dark:bg-[#0b1410] dark:text-[#4ade80]">
                WHOOP API + GPT-5.4-mini
              </span>
            </div>

            <div className="relative my-6 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div className="space-y-2 border border-[#bfd6c7] bg-[#f4f8f5]/95 p-3.5 dark:border-[#22382c] dark:bg-[#0b1410]/90">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#486053] dark:text-[#9eb8a9]">
                  01 / Biometric state
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span>Recovery</span>
                  <span className="font-semibold text-[#16a34a] dark:text-[#4ade80]">74%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>VO2 Max</span>
                  <span className="font-semibold text-[#0d9488] dark:text-[#2dd4bf]">Trending up</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>Recent Strain</span>
                  <span className="font-semibold text-[#ca8a04] dark:text-[#facc15]">Moderate</span>
                </div>
              </div>

              <MoveRight className="mx-auto h-5 w-5 rotate-90 text-[#6e8c7b] sm:rotate-0" aria-hidden="true" />

              <div className="space-y-2 border border-[#bfd6c7] bg-[#f4f8f5]/95 p-3.5 dark:border-[#22382c] dark:bg-[#0b1410]/90">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#486053] dark:text-[#9eb8a9]">
                  02 / JSON Roadmap
                </p>
                <div className="border-l-2 border-[#16a34a] pl-2.5 text-xs dark:border-[#4ade80]">
                  <p className="font-semibold">Speed Pursuit</p>
                  <p className="text-[11px] text-[#486053] dark:text-[#9eb8a9]">Warmup · Fartlek · Recovery</p>
                </div>
                <div className="border-l-2 border-[#0d9488] pl-2.5 text-xs dark:border-[#2dd4bf]">
                  <p className="font-semibold">Endurance Builder</p>
                  <p className="text-[11px] text-[#486053] dark:text-[#9eb8a9]">Progressive overload</p>
                </div>
              </div>
            </div>

            <div className="relative flex flex-wrap items-center gap-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#486053] dark:text-[#a8c2b3]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#16a34a] dark:bg-[#4ade80]" /> AWS Lambda
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0d9488] dark:bg-[#2dd4bf]" /> API Gateway
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#15803d] dark:bg-[#86efac]" /> DynamoDB
              </span>
            </div>
          </div>
        </header>

        <article className="mx-auto max-w-3xl pt-12 leading-7 [&_section>p]:mt-4">
          <p className="mb-12 border-l-2 border-[#16a34a] pl-5 text-xl leading-8 text-[#244031] dark:border-[#4ade80] dark:text-[#cfe3d7]">
            I built Kaizen, an AI workout generator connected to the WHOOP API, so that wearable health data could
            produce structured workout plans that save and adapt over time. This post covers why I started the
            project, how the JSON prompting and serverless AWS backend work, and what happened when I shared the
            prototype on Reddit.
          </p>

          <section id="problem" className="scroll-mt-24">
            <SectionHeading number="01" title="Why I built Kaizen" />
            <p>
              The idea came up while I was interviewing with WHOOP. While reading through posts on the WHOOP
              subreddit to learn how people actually used the app, I kept seeing the same complaint about their AI
              Coach feature. Users said it felt like a basic chatbot with very little integration into the rest of
              the product.
            </p>
            <p>
              You could ask it to write a weekly running plan to raise your VO2 max, and it would reply with a list
              of workouts. After that, the plan stayed buried in the chat log. There was no way to save it to a
              schedule, check off completed workouts, or have the next session adjust when your recovery dropped.
              Some users even wrote that they had to take screenshots of the chat just to remember their workouts for
              the week.
            </p>
            <p>
              I wanted to see if I could build a better version of that workflow. The goal was a wrapper that pulls
              your health data directly from the WHOOP API and turns it into a saved workout roadmap that adjusts as
              new data comes in.
            </p>
          </section>

          <section id="demo" className="mt-14 scroll-mt-24">
            <SectionHeading number="02" title="How the dashboard works" />
            <p>
              When a user opens Kaizen, the app generates a seven-task Health Roadmap based on their fitness goal and
              recent metrics. Each card splits a workout into warmup, main work, and cooldown blocks. Clicking any
              block opens a detail panel with the instructions and the purpose of that drill.
            </p>
            <p>
              After finishing a session, the user records their activity data (VO2 max, heart rate, duration, and
              calories burned). That updates the Task Completion Calendar and plots the new session in the Workout
              Analysis charts built with D3.js.
            </p>
            <div className="mt-7">
              <DemoFigure
                number="01"
                title="Prototype walkthrough"
                description="Generating a seven-task roadmap, viewing workout block instructions, logging activity metrics, and checking the calendar and D3.js charts."
              >
                <video
                  src="/KaizenDemo.mp4"
                  aria-label="Screen recording of Kaizen generating a 7-task health roadmap and updating workout analysis charts"
                  className="aspect-video w-full bg-[#0f1713] object-contain"
                  controls
                  playsInline
                  preload="metadata"
                />
              </DemoFigure>
            </div>
          </section>

          <section id="biometrics" className="mt-14 scroll-mt-24">
            <SectionHeading number="03" title="Adjusting difficulty from WHOOP metrics" />
            <p>
              A fixed workout schedule ignores how your body actually responds during the week. Because Kaizen
              connects directly to the WHOOP API, it can read recent strain, recovery, heart rate, and VO2 max data
              before generating the next set of sessions.
            </p>
            <p>
              That lets the generator respond in two ways. If your WHOOP data shows high recent strain and low
              recovery, Kaizen backs off and assigns lighter recovery workouts such as mobility drills and easy
              stretching. If your recovery is steady and metrics like VO2 max are climbing, it progressively
              overloads the plan by increasing interval length or running pace.
            </p>
            <div className="mt-8 border-y border-[#cfe0d5] py-6 dark:border-[#22382c]">
              <h3 className="mb-5 text-lg font-semibold">How recent metrics steer the next plan</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdaptationCard
                  tone="amber"
                  signal="High strain · Low recovery"
                  action="Lighter recovery sessions"
                  detail="Cuts back intensity and schedules mobility work, easy aerobic sessions, and foam rolling until recovery improves."
                />
                <AdaptationCard
                  tone="green"
                  signal="Strong recovery · Rising VO2 max"
                  action="Progressive overload"
                  detail="Increases interval repeats, target pace, or total run duration so training difficulty rises with your fitness."
                />
              </div>
            </div>
            <p>
              Pulling health metrics is only the input side. To render those workouts inside a real dashboard, the
              model output also had to be structured cleanly.
            </p>
          </section>

          <section id="prompting" className="mt-14 scroll-mt-24">
            <SectionHeading number="04" title="Prompt engineering and JSON parsing" />
            <p>
              Kaizen calls the OpenAI API with{" "}
              <code className="rounded bg-[#e4f1e8] px-1.5 py-0.5 text-sm text-[#14532d] dark:bg-[#12221a] dark:text-[#86efac]">
                gpt-5.4-mini
              </code>{" "}
              to generate each seven-task roadmap. Plain text works fine inside a chat window, but a frontend cannot
              reliably turn an unstructured paragraph into task cards, calendar entries, and clickable drill
              instructions.
            </p>
            <p>
              To handle this, I wrote the prompt so the model has to return a strict JSON object instead of prose.
              The prompt passes in the user&apos;s goal, recent WHOOP metrics, and completed workout history, then
              specifies the exact keys required for every task: a title, a short subtitle, and three workout blocks
              that each contain a name, a purpose, and step-by-step instructions.
            </p>
            <div className="my-7 overflow-x-auto border-y border-[#cfe0d5] bg-[#e9f4ec] p-5 font-mono text-xs leading-6 text-[#183324] dark:border-[#22382c] dark:bg-[#111f17] dark:text-[#bfe3cb]">
              <pre>{`{
  "roadmap": [
    {
      "taskNumber": 1,
      "title": "Speed Pursuit",
      "subtitle": "Push beyond your limits with structured speed work.",
      "blocks": [
        { "name": "Agility Drill", "purpose": "Neuromuscular priming", "instructions": "..." },
        { "name": "Fartlek Training", "purpose": "VO2 max stimulus", "instructions": "..." },
        { "name": "Foam Rolling", "purpose": "Post-session recovery", "instructions": "..." }
      ]
    }
  ]
}`}</pre>
            </div>
            <p>
              When the API responds, the backend parser cleans any stray formatting around the JSON, runs{" "}
              <code className="rounded bg-[#e4f1e8] px-1.5 py-0.5 text-sm text-[#14532d] dark:bg-[#12221a] dark:text-[#86efac]">
                JSON.parse
              </code>
              , and checks that all required fields and tasks exist before saving anything to the database. If a
              response comes back malformed, the backend catches it there instead of breaking the React interface.
            </p>
          </section>

          <section id="architecture" className="mt-14 scroll-mt-24">
            <SectionHeading number="05" title="Building a serverless backend on AWS" />
            <p>
              Workout generation and activity logging happen in short bursts. A user might generate a roadmap once a
              week and log a workout once a day, so paying for an always-on server did not make sense. I built the
              backend as a fully serverless AWS stack so each endpoint only runs when needed.
            </p>
            <p>The application is split across four layers:</p>
            <ul className="mt-4 grid gap-x-8 gap-y-2 pl-5 sm:grid-cols-2 [&_li]:list-disc">
              <li>React frontend with D3.js charts for the roadmap, calendar, and metric history</li>
              <li>AWS API Gateway routing REST requests from the client</li>
              <li>AWS Lambda functions handling WHOOP API calls, OpenAI requests, and JSON parsing</li>
              <li>Amazon DynamoDB storing generated roadmaps, completion dates, and logged metrics</li>
            </ul>
            <p>
              Whenever a user reloads the dashboard, the frontend reads their saved roadmap and historical metrics
              from DynamoDB through API Gateway and Lambda. That keeps page loads fast and avoids making redundant
              calls to the OpenAI API until the user actually needs a new or updated plan.
            </p>
          </section>

          <section id="community" className="mt-14 scroll-mt-24">
            <SectionHeading number="06" title="Sharing the prototype on Reddit" />
            <p>
              Kaizen was one of the first projects I ever released to the public. After deploying the prototype on
              Vercel, I recorded a short demo video and posted it to the WHOOP subreddit to see what actual members
              thought of the idea.
            </p>
            <p>
              People liked it much more than I expected. Other developers and WHOOP users upvoted the thread, asked
              when the Vercel link would be open to try, and described the exact frustrations that led me to build
              it. One commenter mentioned asking the official coach for a VO2 max plan and having to screenshot it
              because there was no way to save it.
            </p>
            <div className="mt-7 grid gap-5">
              <DemoFigure
                number="02"
                title="Feedback from r/whoop"
                description="Comments from other developers and WHOOP users asking to try the Vercel deployment."
              >
                <Image
                  src="/WhoopReddit1.png"
                  alt="Reddit comments on the WHOOP subreddit praising the Kaizen prototype and asking about the Vercel link"
                  width={701}
                  height={292}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="h-auto w-full bg-[#111315] object-contain"
                />
              </DemoFigure>
              <DemoFigure
                number="03"
                title="Feature requests from users"
                description="WHOOP members describing why saved workout roadmaps matter and asking for automatic metric syncing."
              >
                <Image
                  src="/WhoopReddit2.png"
                  alt="Additional Reddit comments discussing wanting saved workout plans and automatic adaptation from WHOOP metrics"
                  width={748}
                  height={698}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="h-auto w-full bg-[#111315] object-contain"
                />
              </DemoFigure>
            </div>
            <p>
              Seeing strangers react to something I built on my own really stuck with me. Before Kaizen, almost
              everything I coded stayed in school assignments or local repos. Getting real feedback from people who
              wanted to use the feature in their own training pushed me to keep going with computer science, because
              building software that people actually enjoy using is my favorite part of the field.
            </p>
          </section>

          <footer className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-[#cfe0d5] pt-6 dark:border-[#22382c]">
            <p className="text-sm text-[#486053] dark:text-[#9eb8a9]">Kaizen / Serverless AI fitness roadmap</p>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="https://isaac-thean-whoop.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#486053] hover:text-[#12231a] dark:text-[#9eb8a9] dark:hover:text-[#eaf4ee]"
              >
                Live demo <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/#portfolio"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#15803d] hover:text-[#16a34a] dark:text-[#4ade80] dark:hover:text-[#86efac]"
              >
                Explore my projects <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </footer>
        </article>
      </div>
    </main>
  )
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="mb-5 flex items-baseline gap-4">
      <span className="text-xs font-semibold tracking-[0.12em] text-[#15803d] dark:text-[#4ade80]">{number}</span>
      <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">{title}</h2>
    </div>
  )
}

function DemoFigure({
  number,
  title,
  description,
  className,
  children,
}: {
  number: string
  title: string
  description: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <figure className={`min-w-0 border-y border-[#cfe0d5] py-4 dark:border-[#22382c] ${className ?? ""}`}>
      <div className="relative overflow-hidden bg-[#0f1713]">{children}</div>
      <figcaption className="pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#15803d] dark:text-[#4ade80]">
          {number} / {title}
        </p>
        <p className="mt-2 text-sm leading-6 text-[#486053] dark:text-[#a8c2b3]">{description}</p>
      </figcaption>
    </figure>
  )
}

function AdaptationCard({
  tone,
  signal,
  action,
  detail,
}: {
  tone: "amber" | "green"
  signal: string
  action: string
  detail: string
}) {
  const accent =
    tone === "green"
      ? "border-[#16a34a] text-[#15803d] dark:border-[#4ade80] dark:text-[#4ade80]"
      : "border-[#ca8a04] text-[#a16207] dark:border-[#facc15] dark:text-[#facc15]"

  return (
    <div className={`border-l-2 bg-[#e9f4ec] p-4 dark:bg-[#12221a] ${accent}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.12em]">{signal}</p>
      <p className="mt-1 text-base font-semibold text-[#12231a] dark:text-[#eaf4ee]">{action}</p>
      <p className="mt-2 text-sm leading-6 text-[#486053] dark:text-[#a8c2b3]">{detail}</p>
    </div>
  )
}
