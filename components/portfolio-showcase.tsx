"use client"

import { useState, useRef, useEffect } from "react"
import { ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface Project {
  id: string
  title: string
  description: string
  thumbnail?: string
  href: string
  technologies: string[]
  featured: boolean
  category: "web" | "ml"
}

const projects: Project[] = [
  {
    id: "Kaizen",
    title: "Kaizen: Personalized AI Workout Generator",
    description:
      "A serverless AWS + WHOOP API training engine using GPT-5.4-mini JSON prompting to turn biometric data into adaptive workout roadmaps.",
    thumbnail: "/Kaizen.png",
    href: "/blog/kaizen",
    technologies: ["OpenAI API", "AWS Lambda", "DynamoDB", "React"],
    featured: true,
    category: "web",
  },
  {
    id: "VocaPersona",
    title: "VocaPersona: Speech-Based Personality Analysis (WIP)",
    description:
      "An experiment in inferring Big Five personality traits from natural interview speech using a fine-tuned BERT encoder and live React interface.",
    thumbnail: "/VocaPersona.png",
    href: "/blog/vocapersona",
    technologies: ["PyTorch", "BERT", "React", "AWS"],
    featured: true,
    category: "ml",
  },
]

export default function PortfolioShowcase() {
  const [filter, setFilter] = useState<string>("all")
  const containerRef = useRef<HTMLDivElement>(null)

  const filteredProjects =
    filter === "all"
      ? projects
      : projects.filter((project) => project.category === filter || (filter === "featured" && project.featured))

  const showPredictiveDelay = filter === "all" || filter === "featured" || filter === "ml"

  useEffect(() => {
    if (!containerRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-fade-in")
          }
        })
      },
      { threshold: 0.1 },
    )

    const projectElements = containerRef.current.querySelectorAll(".project-card")
    projectElements.forEach((el) => observer.observe(el))

    return () => {
      projectElements.forEach((el) => observer.unobserve(el))
    }
  }, [filteredProjects, showPredictiveDelay])

  return (
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent">
              My Portfolio
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl">
              Explore my projects as technical write-ups covering the motivation, architecture, and lessons behind each
              build.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mt-4 md:mt-0">
            {[
              { id: "all", label: "All Projects" },
              { id: "featured", label: "Featured" },
              { id: "web", label: "Full-Stack" },
              { id: "ml", label: "Machine Learning" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium transition-colors",
                  filter === item.id
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white dark:from-purple-500 dark:to-pink-500"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <Link
              key={project.id}
              href={project.href}
              className="project-card group block overflow-hidden rounded-xl bg-white opacity-0 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-gray-800"
            >
              <div className="relative aspect-video overflow-hidden border-b border-[#d8ded8] bg-[#161a18] dark:border-[#35433b]">
                {project.thumbnail && (
                  <Image
                    src={project.thumbnail}
                    alt={project.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute bottom-4 left-4 text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
                  Technical article
                </span>
                <ArrowUpRight className="absolute bottom-4 right-4 h-4 w-4 text-[#f18a68] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="p-6">
                <h3 className="mb-2 text-xl font-bold transition-colors group-hover:text-[#a9482e] dark:group-hover:text-[#f18a68]">
                  {project.title}
                </h3>
                <p className="mb-4 line-clamp-2 text-gray-600 dark:text-gray-300">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <span key={tech} className="rounded-full bg-gray-100 px-2 py-1 text-xs dark:bg-gray-700">
                      {tech}
                    </span>
                  ))}
                  {project.technologies.length > 3 && (
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs dark:bg-gray-700">
                      +{project.technologies.length - 3}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}

          {showPredictiveDelay && (
            <Link
              href="/blog/predictive-delay-engine"
              className="project-card group block overflow-hidden rounded-xl bg-white opacity-0 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-gray-800"
            >
              <div className="relative aspect-video overflow-hidden border-b border-[#d8ded8] bg-[#e8eee8] dark:border-[#35433b] dark:bg-[#1b2721]">
                <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(57,92,72,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(57,92,72,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
                <div className="absolute inset-x-0 top-[24%] h-[40%] bg-[#2b3430]" />
                <div className="absolute inset-y-0 left-[76%] w-[16%] bg-[#2b3430]" />
                <div className="absolute inset-x-0 top-[44%] border-t border-dashed border-white/50" />
                <div className="absolute left-[84%] top-0 h-full border-l border-dashed border-white/40" />
                {["17%", "33%", "49%", "65%", "81%"].map((position, index) => (
                  <div
                    key={position}
                    aria-hidden="true"
                    className="absolute top-[44%] z-10 h-5 w-9 -translate-x-1/2 -translate-y-1/2 rounded-md border-2 border-white/80 shadow-md"
                    style={{ left: position }}
                  >
                    <div className={cn("absolute inset-0 rounded-sm", index === 4 ? "bg-[#d64b3b]" : "bg-[#1673d1]")} />
                    <div className="absolute right-1 top-1/2 h-2 w-3 -translate-y-1/2 rounded-sm bg-[#dcecf2]/90" />
                  </div>
                ))}
                <div className="absolute right-[5%] top-[10%] flex items-center gap-1.5 border border-[#d64b3b]/40 bg-[#f7f7f3] px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#a4382d] dark:bg-[#101714] dark:text-[#f18a68]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#d64b3b]" /> Pickup / queue
                </div>
                <span className="absolute bottom-4 left-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#52645b] dark:text-[#b7c4bc]">
                  Technical article
                </span>
                <ArrowUpRight className="absolute bottom-4 right-4 h-4 w-4 text-[#a9482e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#f18a68]" />
              </div>
              <div className="p-6">
                <h3 className="mb-2 text-xl font-bold transition-colors group-hover:text-[#a9482e] dark:group-hover:text-[#f18a68]">
                  Predicting Congestion in Autonomous Vehicle Fleets
                </h3>
                <p className="mb-4 line-clamp-2 text-gray-600 dark:text-gray-300">
                  A Temporal Graph Neural Network for forecasting lane-level delays and helping fleet planners get
                  ahead of traffic.
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Graph Neural Networks", "LSTM", "Simulation"].map((technology) => (
                    <span key={technology} className="rounded-full bg-gray-100 px-2 py-1 text-xs dark:bg-gray-700">
                      {technology}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
