import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowUpRight, Code, ExternalLink, Mic, MoveRight } from "lucide-react"

export const metadata: Metadata = {
  title: "VocaPersona: Inferring Personality from Natural Speech | Isaac Thean",
  description:
    "An experiment in learning emotion and Big Five personality traits from spoken responses using a fine-tuned BERT encoder.",
}

export default function VocaPersonaArticle() {
  return (
    <main className="min-h-screen bg-[#f4f7fb] pb-24 pt-24 text-[#132033] dark:bg-[#0c1320] dark:text-[#eaf0f8]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Link
          href="/#portfolio"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#4b5d75] transition-colors hover:text-[#2563eb] dark:text-[#9eb1ca] dark:hover:text-[#60a5fa]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to portfolio
        </Link>

        <header className="grid items-center gap-12 border-b border-[#d2deec] pb-14 dark:border-[#22324a] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-20">
          <div className="max-w-2xl">
            <div className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#2563eb] dark:text-[#60a5fa]">
              <span className="h-px w-8 bg-current" /> Engineering journal / Natural language &amp; speech
            </div>
            <h1 className="text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
              VocaPersona: inferring personality from natural speech
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#4b5d75] dark:text-[#a6b8d0]">
              An experiment in replacing multiple-choice personality tests with spoken conversation, powered by a
              fine-tuned BERT encoder.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm font-medium">
              <a
                href="https://vocapersona.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#2563eb] transition-colors hover:text-[#1d4ed8] dark:text-[#60a5fa] dark:hover:text-[#93c5fd]"
              >
                Live prototype <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href="https://github.com/TheanIsaac"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#4b5d75] transition-colors hover:text-[#132033] dark:text-[#9eb1ca] dark:hover:text-[#eaf0f8]"
              >
                GitHub profile <Code className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div
            aria-label="Diagram showing a spoken audio waveform transcribed into text, encoded by a fine-tuned BERT model, and mapped to Big Five personality scores"
            role="img"
            className="relative flex min-h-[330px] flex-col justify-between overflow-hidden border border-[#d2deec] bg-[#e5eef9] p-6 dark:border-[#22324a] dark:bg-[#132036] sm:min-h-[390px] sm:p-8"
          >
            <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(37,99,235,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(37,99,235,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
            <div className="relative flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4b5d75] dark:text-[#a6b8d0]">
              <span>Speech-to-trait pipeline</span>
              <span className="border border-[#2563eb]/40 bg-[#f4f7fb] px-2 py-0.5 text-[#2563eb] dark:bg-[#0c1320] dark:text-[#60a5fa]">
                PyTorch · BERT · WIP
              </span>
            </div>

            <div className="relative my-6 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div className="space-y-3 border border-[#c3d4ea] bg-[#f4f7fb]/95 p-3.5 dark:border-[#22324a] dark:bg-[#0c1320]/90">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4b5d75] dark:text-[#9eb1ca]">
                  01 / Spoken response
                </p>
                <div className="flex h-9 items-end gap-1" aria-hidden="true">
                  {[35, 65, 90, 50, 80, 40, 95, 70, 45, 85, 60, 30].map((height, idx) => (
                    <span
                      key={idx}
                      className="flex-1 rounded-sm bg-[#2563eb]/85 dark:bg-[#60a5fa]"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <p className="text-[11px] leading-4 text-[#4b5d75] dark:text-[#9eb1ca]">
                  &ldquo;I usually start by asking about what people are working on...&rdquo;
                </p>
              </div>

              <MoveRight className="mx-auto h-5 w-5 rotate-90 text-[#7288a6] sm:rotate-0" aria-hidden="true" />

              <div className="space-y-2 border border-[#c3d4ea] bg-[#f4f7fb]/95 p-3.5 dark:border-[#22324a] dark:bg-[#0c1320]/90">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4b5d75] dark:text-[#9eb1ca]">
                  02 / Trait estimate
                </p>
                <MiniTraitBar label="Openness" value="78%" color="bg-[#2563eb] dark:bg-[#60a5fa]" />
                <MiniTraitBar label="Extraversion" value="72%" color="bg-[#0284c7] dark:bg-[#38bdf8]" />
                <MiniTraitBar label="Agreeableness" value="81%" color="bg-[#4f46e5] dark:bg-[#818cf8]" />
                <MiniTraitBar label="Neuroticism" value="24%" color="bg-[#64748b] dark:bg-[#94a3b8]" />
              </div>
            </div>

            <div className="relative flex flex-wrap items-center gap-3 text-[10px] font-medium uppercase tracking-[0.12em] text-[#4b5d75] dark:text-[#a6b8d0]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#2563eb] dark:bg-[#60a5fa]" /> Fine-tuned BERT
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" /> Big Five traits
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#4f46e5] dark:bg-[#818cf8]" /> Real-time UI
              </span>
            </div>
          </div>
        </header>

        <article className="mx-auto max-w-3xl pt-12 leading-7 [&_section>p]:mt-4">
          <p className="mb-12 border-l-2 border-[#2563eb] pl-5 text-xl leading-8 text-[#223754] dark:border-[#60a5fa] dark:text-[#cedcf0]">
            I built VocaPersona as an experiment in learning emotion and personality from speech. Imagine taking a job
            interview where, instead of clicking through a long personality test, you simply talk with the interviewer
            and a model builds a personality analysis from your spoken answers. This post explains why I started the
            project, how the fine-tuned BERT encoder works, and how the live web app connects to it.
          </p>

          <section id="problem" className="scroll-mt-24">
            <SectionHeading number="01" title="Why I started VocaPersona" />
            <p>
              Job applications frequently include standardized personality questionnaires with dozens of repetitive
              statements rated from &ldquo;Strongly Disagree&rdquo; to &ldquo;Strongly Agree.&rdquo; They are tedious
              for applicants to fill out, and they are easy to game because most people can guess which answers an
              employer wants to see.
            </p>
            <p>
              A normal interview conversation works differently. When someone answers an open-ended question like how
              they approach meeting new people, their word choice and emotional framing come out much more naturally
              than they do on a multiple-choice form.
            </p>
            <p>
              I created VocaPersona to test whether a machine learning model could estimate personality traits
              directly from spoken interview responses. If that worked reliably, a simple conversation could replace a
              separate questionnaire.
            </p>
          </section>

          <section id="interface" className="mt-14 scroll-mt-24">
            <SectionHeading number="02" title="How the interface works" />
            <p>
              The frontend is built in React and shows one conversational prompt at a time. The user clicks the
              microphone button, answers out loud, and watches their response appear in the live transcript box.
            </p>
            <p>
              Below the prompt card, an analysis panel displays percentage bars for the Big Five personality traits
              (Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism). A connection indicator at
              the bottom confirms that the browser is linked to the backend inference service.
            </p>

            <div className="mt-7">
              <DemoFigure
                number="01"
                title="Interview prompt and trait panel"
                description="The user speaks an answer to an open-ended question, sees the live transcript, and views updated Big Five trait scores underneath."
              >
                <Image
                  src="/VocaPersona.png"
                  alt="VocaPersona interface showing an open-ended interview question, microphone button, live transcript box, and Big Five personality trait bars"
                  width={3408}
                  height={1938}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="h-auto w-full object-cover"
                />
              </DemoFigure>
            </div>

            <div className="mt-8 border-y border-[#d2deec] py-6 dark:border-[#22324a]">
              <h3 className="mb-5 text-lg font-semibold">Live session flow in the browser</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <FlowStep
                  step="Step 01"
                  title="Voice capture"
                  detail="Open-ended interview prompt with a single microphone toggle to record the answer."
                  icon={<Mic className="h-4 w-4 text-[#2563eb] dark:text-[#60a5fa]" />}
                />
                <FlowStep
                  step="Step 02"
                  title="Live transcript"
                  detail="Spoken words stream into the transcript box so the speaker can review what was captured."
                />
                <FlowStep
                  step="Step 03"
                  title="Trait readout"
                  detail="Five Big Five progress bars update as each response is scored by the backend."
                />
              </div>
            </div>
          </section>

          <section id="traits" className="mt-14 scroll-mt-24">
            <SectionHeading number="03" title="How language maps to personality scores" />
            <p>
              VocaPersona scores a speaker along the five Big Five dimensions on a continuous percentage scale. Using
              continuous numbers lets the model capture small differences in how people talk rather than forcing every
              speaker into a binary bucket.
            </p>
            <p>
              The main idea is that phrasing carries consistent emotional signals. If someone uses more negative or
              pessimistic language when describing a situation, the model raises their pessimism and neuroticism
              scores. If they describe the same situation with optimistic and open phrasing, those scores move in the
              opposite direction.
            </p>
            <div className="mt-8 border-y border-[#d2deec] py-6 dark:border-[#22324a]">
              <h3 className="mb-5 text-lg font-semibold">Example of how framing shifts the scores</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <SignalCard
                  tone="slate"
                  heading="More negative language"
                  quote="“Honestly, meeting new people usually drains me and I mostly worry about saying the wrong thing.”"
                  effect="Pushes the pessimism and neuroticism score higher and lowers the extraversion estimate."
                />
                <SignalCard
                  tone="blue"
                  heading="More positive language"
                  quote="“I like asking people what they are working on, since most of my best collaborations started that way.”"
                  effect="Raises the openness and extraversion estimates and lowers the pessimism score."
                />
              </div>
            </div>
            <p>
              To train a model to pick up these differences, I first needed examples that paired interview responses
              with target scores.
            </p>
          </section>

          <section id="dataset" className="mt-14 scroll-mt-24">
            <SectionHeading number="04" title="Building a generated response dataset" />
            <p>
              Public datasets that pair open-ended spoken interview answers with personality scores are hard to find,
              and recording thousands of labeled interviews by hand was not realistic for an independent project. To
              get started, I built a generated dataset of responses to interview-style questions.
            </p>
            <p>
              For each question, I generated answers that varied across different trait levels. Some answers leaned
              heavily toward pessimistic or cautious framing, while others leaned toward optimistic or outgoing
              phrasing, and each answer carried target trait scores. That gave the model a balanced set of examples
              across the score range.
            </p>
            <p>
              Generated data has clear limits. Written synthetic answers are cleaner than real spoken transcripts,
              which include pauses and filler words. Even so, it allowed me to train and test the full encoder
              pipeline before moving on to real audio collection.
            </p>
          </section>

          <section id="model" className="mt-14 scroll-mt-24">
            <SectionHeading number="05" title="Fine-tuning a BERT encoder in PyTorch" />
            <p>
              The scoring model is a fine-tuned BERT (Bidirectional Encoder Representations from Transformers) encoder
              built with PyTorch and Hugging Face Transformers. Because BERT reads an entire sentence in both
              directions, it accounts for negation and context. It can tell the difference between &ldquo;I am not
              worried about speaking up&rdquo; and &ldquo;I am always worried about speaking up,&rdquo; which a simple
              keyword counter would miss.
            </p>
            <p>
              I started from pretrained BERT weights using transfer learning, then trained a regression head on top of
              the encoder output using the generated response dataset. Each transcribed answer is split into subword
              tokens, encoded into a sentence vector, and mapped to five continuous trait scores trained with mean
              squared error loss. On the conversation side, I also tested LoRA fine-tuning on Llama 3.2 to generate
              follow-up interview questions dynamically.
            </p>
            <p>
              A single short answer can easily skew a prediction if the speaker happens to be describing a bad day.
              Averaging predictions across several open-ended prompts smooths out one-off spikes and tracks steadier
              patterns across the conversation.
            </p>
            <p>Each response moves through four steps:</p>
            <ul className="mt-4 grid gap-x-8 gap-y-2 pl-5 sm:grid-cols-2 [&_li]:list-disc">
              <li>Microphone records the spoken response in the browser</li>
              <li>Speech-to-text transcribes the audio into text</li>
              <li>Fine-tuned BERT encodes the transcript and predicts trait scores</li>
              <li>Running scores update across questions in the React interface</li>
            </ul>
          </section>

          <section id="system" className="mt-14 scroll-mt-24">
            <SectionHeading number="06" title="Connecting the model to a live web app" />
            <p>
              Running inference only inside a notebook makes it hard to tell how the model feels in practice, so I
              deployed the PyTorch backend on AWS and wired it to the React frontend. Watching the five trait bars
              move right after speaking an answer made it much easier to spot failure cases such as very short replies
              or sarcastic phrasing.
            </p>
            <p>
              VocaPersona is still a work in progress. The text-based BERT pipeline and live browser interface work
              end to end, while blending vocal tonality directly into the encoder remains an open area of the
              experiment.
            </p>
          </section>

          <footer className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-[#d2deec] pt-6 dark:border-[#22324a]">
            <p className="text-sm text-[#4b5d75] dark:text-[#9eb1ca]">VocaPersona / Speech-based personality analysis</p>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="https://vocapersona.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4b5d75] hover:text-[#132033] dark:text-[#9eb1ca] dark:hover:text-[#eaf0f8]"
              >
                Live demo <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/#portfolio"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#2563eb] hover:text-[#1d4ed8] dark:text-[#60a5fa] dark:hover:text-[#93c5fd]"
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
      <span className="text-xs font-semibold tracking-[0.12em] text-[#2563eb] dark:text-[#60a5fa]">{number}</span>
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
    <figure className={`min-w-0 border-y border-[#d2deec] py-4 dark:border-[#22324a] ${className ?? ""}`}>
      <div className="relative overflow-hidden bg-[#e5eef9] dark:bg-[#132036]">{children}</div>
      <figcaption className="pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#2563eb] dark:text-[#60a5fa]">
          {number} / {title}
        </p>
        <p className="mt-2 text-sm leading-6 text-[#4b5d75] dark:text-[#a6b8d0]">{description}</p>
      </figcaption>
    </figure>
  )
}

function FlowStep({
  step,
  title,
  detail,
  icon,
}: {
  step: string
  title: string
  detail: string
  icon?: React.ReactNode
}) {
  return (
    <div className="border-l-2 border-[#2563eb] bg-[#e9f0fa] p-4 dark:border-[#60a5fa] dark:bg-[#132036]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2563eb] dark:text-[#60a5fa]">{step}</p>
        {icon}
      </div>
      <p className="mt-1 text-base font-semibold text-[#132033] dark:text-[#eaf0f8]">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[#4b5d75] dark:text-[#a6b8d0]">{detail}</p>
    </div>
  )
}

function MiniTraitBar({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span>{label}</span>
        <span className="font-semibold text-[#4b5d75] dark:text-[#a6b8d0]">{value}</span>
      </div>
      <div className="h-1.5 w-full bg-[#d2deec] dark:bg-[#22324a]">
        <div className={`h-full ${color}`} style={{ width: value }} />
      </div>
    </div>
  )
}

function SignalCard({
  tone,
  heading,
  quote,
  effect,
}: {
  tone: "slate" | "blue"
  heading: string
  quote: string
  effect: string
}) {
  const accent =
    tone === "blue"
      ? "border-[#2563eb] text-[#1d4ed8] dark:border-[#60a5fa] dark:text-[#60a5fa]"
      : "border-[#64748b] text-[#475569] dark:border-[#94a3b8] dark:text-[#94a3b8]"

  return (
    <div className={`border-l-2 bg-[#e9f0fa] p-4 dark:bg-[#132036] ${accent}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.12em]">{heading}</p>
      <p className="mt-2 text-sm italic leading-6 text-[#132033] dark:text-[#eaf0f8]">{quote}</p>
      <p className="mt-2 text-xs leading-5 text-[#4b5d75] dark:text-[#a6b8d0]">{effect}</p>
    </div>
  )
}
