import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, ArrowUpRight, MoveRight } from "lucide-react"

export const metadata: Metadata = {
  title: "Predicting Congestion in Autonomous Vehicle Fleets | Isaac Thean",
  description: "A temporal graph model that predicts lane delays from vehicle routes and recent traffic.",
}

export default function PredictiveDelayEngineArticle() {
  return (
    <main className="min-h-screen bg-[#f7f7f3] pb-24 pt-24 text-[#192621] dark:bg-[#101714] dark:text-[#edf2ed]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Link
          href="/#portfolio"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#52645b] transition-colors hover:text-[#d25c3b] dark:text-[#aebdb4] dark:hover:text-[#f18a68]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to portfolio
        </Link>

        <header className="grid items-center gap-12 border-b border-[#d8ded8] pb-14 dark:border-[#35433b] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-20">
          <div className="max-w-2xl">
            <div className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#c25435] dark:text-[#f18a68]">
              <span className="h-px w-8 bg-current" /> Engineering journal / Machine learning
            </div>
            <h1 className="text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">
              Predicting congestion in autonomous vehicle fleets
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#52645b] dark:text-[#b7c4bc]">
              A temporal graph model that predicts lane delays before queues form.
            </p>
          </div>

          <div
            aria-label="Top-down road map with a line of vehicles following one another toward a blocked pickup point"
            role="img"
            className="relative min-h-[330px] overflow-hidden border border-[#d8ded8] bg-[#e8eee8] dark:border-[#35433b] dark:bg-[#1b2721] sm:min-h-[390px]"
          >
            <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(57,92,72,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(57,92,72,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
            <div className="absolute inset-x-0 top-[39%] h-[34%] bg-[#2b3430] shadow-[0_10px_28px_rgba(20,30,24,0.2)]" />
            <div className="absolute inset-y-0 left-[76%] w-[16%] bg-[#2b3430]" />
            <div className="absolute inset-x-0 top-[56%] border-t border-dashed border-white/50" />
            <div className="absolute left-[84%] top-0 h-full border-l border-dashed border-white/40" />
            <div className="absolute left-[8%] top-[10%] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#52645b] dark:text-[#b7c4bc]">
              North yard / lane 04
            </div>
            {[
              { position: "17%", color: "bg-[#1673d1]" },
              { position: "33%", color: "bg-[#1673d1]" },
              { position: "49%", color: "bg-[#1673d1]" },
              { position: "65%", color: "bg-[#1673d1]" },
              { position: "81%", color: "bg-[#d64b3b]" },
            ].map((vehicle, index) => (
              <RoadVehicle key={vehicle.position} position={vehicle.position} color={vehicle.color} index={index} />
            ))}
            <div className="absolute right-[5%] top-[27%] flex items-center gap-2 border border-[#d64b3b]/40 bg-[#f7f7f3] px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#a4382d] dark:bg-[#101714] dark:text-[#f18a68]">
              <span className="h-2 w-2 rounded-full bg-[#d64b3b]" /> Pickup / queue
            </div>
            <div className="absolute bottom-[9%] left-[8%] flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#52645b] dark:text-[#b7c4bc]">
              <span className="h-2 w-2 rounded-full bg-[#1673d1]" /> Vehicles follow the same lane
              <MoveRight className="h-3.5 w-3.5" />
              <span className="h-2 w-2 rounded-full bg-[#d64b3b]" /> Blocked pickup
            </div>
          </div>
        </header>

        <article className="mx-auto max-w-3xl pt-12 leading-7 [&_section>p]:mt-4">
            <p className="mb-12 border-l-2 border-[#d25c3b] pl-5 text-xl leading-8 text-[#34483c] dark:text-[#d4dfd6]">
              I built the Predictive Delay Engine, a model that predicts where traffic jams will form in a fleet of
              autonomous (self-driving) vehicles, so that route planners can be warned early enough to act. This post
              follows the idea from the beginning, starting with why congestion matters and what the model predicts,
              and then covering how it learns and what can be built on top of its predictions.
            </p>

            <section id="problem" className="scroll-mt-24">
              <SectionHeading number="01" title="Why congestion slows the whole fleet" />
              <p>
                An autonomous fleet is a group of self-driving vehicles that carry people or goods, such as robots
                moving items across a warehouse or cars answering pickup requests, and because these vehicles share
                the same lanes and often head to the same places, like a pickup point, space is limited and a single
                stopped vehicle forces the vehicles behind it to stop as well.
              </p>
              <p>
                A single stop can grow into a larger problem, because the line of waiting vehicles gets longer until
                it reaches an intersection and blocks the vehicles trying to cross, which leaves vehicles that were
                never headed for the pickup point stuck as well. Waiting vehicles are not doing useful work, so jobs
                finish late and the fleet completes less work overall.
              </p>
              <p>
                Many routing systems send each vehicle along its own shortest path, but if the shortest path for many
                vehicles runs through the same lane, they all arrive together and slow each other down, which means a
                route that is shortest on a map can be slow in practice.
              </p>
              <p>
                To choose better, a planner needs to know how crowded each lane will be when the vehicle gets there
                rather than how crowded it is now, and that is what congestion prediction provides. If the planner is
                warned that a lane will back up, it can send some vehicles another way before the queue forms.
              </p>
            </section>

            <section id="demo" className="mt-14 scroll-mt-24">
              <SectionHeading number="02" title="What a queue looks like" />
              <p>
                Before looking at how the model works, it helps to see the problem it addresses: in the first
                recording, vehicles travel toward pickup points, and in the second, a vehicle stops at a pickup point
                and the vehicles behind it form a queue.
              </p>
              <p>
                The engine marks each lane by how much delay it expects, from green for little delay toward orange and
                red for a lot, and the illustration after the recordings shows the same idea in a simpler form.
              </p>
              <div className="mt-7 grid gap-5 md:grid-cols-2">
                <DemoFigure
                  number="01"
                  title="Vehicles approach"
                  description="Vehicles travel through shared lanes toward pickup jobs."
                >
                  <Image
                    src="/VehiclesMoving.gif"
                    alt="Fleet vehicles moving along green lanes toward pickup points"
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </DemoFigure>
                <DemoFigure
                  number="02"
                  title="A queue forms"
                  description="Vehicles queue behind the blocked pickup point. The Predictive Delay Engine successfully predicts delay forming on the target lane: as more vehicles approach, the lane changes from bright green (low delay) to orange (higher predicted delay)."
                >
                  <Image
                    src="/congestionbuildup.gif"
                    alt="Several fleet vehicles queue on a lane near pickup points"
                    fill
                    unoptimized
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </DemoFigure>
                <DemoFigure
                  number="03"
                  title="Predicted delay appears"
                  className="md:col-span-2"
                  description="Observe the target lane change from green to yellow. This indicates predicted delay because a vehicle blockage is approaching the lane."
                >
                  <video
                    src="/CongestionVideo1.mp4"
                    aria-label="Traffic simulation showing a lane changing from green to yellow as a vehicle blockage approaches"
                    className="h-full w-full object-cover"
                    controls
                    playsInline
                    preload="metadata"
                  />
                </DemoFigure>
              </div>
              <div className="mt-8 border-y border-[#d8ded8] py-6 dark:border-[#35433b]">
                <h3 className="mb-5 text-lg font-semibold">Predicted delay on the target lane</h3>
                <div
                  role="img"
                  aria-label="Illustration of the target lane changing from green for low delay to red for high predicted delay"
                  className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]"
                >
                  <DelayLane label="Now" delay="Low delay" tone="green" vehiclePositions={["20%", "52%", "83%"]} />
                  <MoveRight className="mx-auto h-5 w-5 rotate-90 text-[#8b978f] sm:rotate-0" aria-hidden="true" />
                  <DelayLane label="Predicted" delay="High delay" tone="red" vehiclePositions={["64%", "75%", "84%"]} />
                </div>
                <p className="mt-4 text-sm leading-6 text-[#65756c] dark:text-[#9eadA3]">
                  This simplified example uses red for high predicted delay; the queue GIF shows the lane shifting
                  from green to orange as vehicles approach the blocked pickup point.
                </p>
              </div>
            </section>

            <section id="delay" className="mt-14 scroll-mt-24">
              <SectionHeading number="03" title="Turning congestion into a number" />
              <p>
                Color is easy for a person to read, but a route planner needs something it can compare, so the engine
                predicts one number for each lane, which is its delay.
              </p>
              <h3 className="mt-7 text-xl font-semibold">What delay means</h3>
              <p>
                Delay is the extra time a vehicle spends in a lane compared with a clear lane, where the travel time
                on a clear lane is called its free-flow time. If a lane normally takes 15 seconds to cross and a
                vehicle takes 25, the delay is 10 seconds, and I estimate each lane's free-flow time from the speeds
                vehicles have historically driven there.
              </p>
              <p>
                Measuring extra time instead of total time makes short and long lanes comparable, since both can show
                how much they are slowing vehicles down.
              </p>
              <h3 className="mt-7 text-xl font-semibold">Why predict instead of measure</h3>
              <p>
                Delay that has already happened is not useful for rerouting because the vehicles are already stuck,
                so the model predicts the delay each lane will have during a future 10-second window, which lets it
                warn about a lane that is empty right now when planned routes show several vehicles about to enter it.
              </p>
              <p>
                To make this prediction for every lane at once, the model has to know how lanes are connected,
                because a queue does not stay in one lane and instead spreads backward into the lanes that lead to it.
              </p>
            </section>

            <section id="network" className="mt-14 scroll-mt-24">
              <SectionHeading number="04" title="Giving the model a map of the roads" />
              <p>
                A computer can only reason about connections it is given, so a road network has to be written down as
                data, and the format affects what the model can learn. I started from published research on
                predicting congestion for warehouse robots.
              </p>
              <h3 className="mt-7 text-xl font-semibold">A grid works for a warehouse floor</h3>
              <p>
                <a
                  href="https://www.amazon.science/blog/predicting-congestion-in-fleets-of-robots"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#a9482e] underline decoration-[#d25c3b]/50 underline-offset-4 hover:text-[#d25c3b] dark:text-[#f18a68]"
                >
                  Amazon Science's warehouse-robot congestion research
                </a>{" "}
                is a useful reference. A warehouse floor is a flat area that can be divided into equal square cells,
                forming a grid, and each cell can hold a value such as how many robots are expected to pass through
                it. In the image the values are higher where several robot paths meet, which is where congestion is
                most likely, and a map of predicted delay can be built the same way.
              </p>
              <figure className="my-7 border-y border-[#d8ded8] py-4 dark:border-[#35433b]">
                <Image
                  src="/WarehouseGrid.jpeg"
                  alt="Warehouse floor represented as a 2D grid with projected occupancy and several paths converging near the center"
                  width={1366}
                  height={768}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="h-auto w-full"
                />
                <figcaption className="mt-3 text-sm leading-6 text-[#65756c] dark:text-[#9eadA3]">
                  The source image shows projected occupancy and path features. It is not an output from my model.
                </figcaption>
              </figure>
              <h3 className="mt-7 text-xl font-semibold">Roads do not fit a grid</h3>
              <p>
                A grid assumes that cells next to each other on the map are connected, but roads break that
                assumption: two lanes can sit side by side and never connect, a vehicle can only move from one lane to
                the next where a turn is allowed, and lanes also differ in length and direction.
              </p>
              <p>
                A better format is a graph, which is a set of items and the connections between them. In my graph,
                each lane is an item (a node) and each legal turn from one lane to another is a connection (an edge),
                so the graph records which lanes can feed traffic into which others.
              </p>
              <h3 className="mt-7 text-xl font-semibold">Reading a graph instead of a grid</h3>
              <p>
                A convolutional neural network (CNN) is a model that works on grids and learns patterns by looking at
                each cell together with the cells next to it, and a graph convolutional network (GCN) applies the
                same idea to a graph by looking at each node together with the nodes it is connected to.
              </p>
              <p>
                For traffic, that means the prediction for one lane takes into account the lanes that lead into it, so
                if a queue is growing on a lane, the model can raise its prediction for the lanes behind it.
              </p>
              <figure className="my-7 border-y border-[#d8ded8] py-4 dark:border-[#35433b]">
                <Image
                  src="/CNN%20to%20GCN.jpeg"
                  alt="Diagram comparing a CNN operating on a regular grid with a GCN operating on connected graph nodes"
                  width={450}
                  height={225}
                  sizes="(max-width: 768px) 100vw, 450px"
                  className="mx-auto h-auto w-full max-w-[450px]"
                />
                <figcaption className="mt-3 text-sm leading-6 text-[#65756c] dark:text-[#9eadA3]">
                  A CNN follows grid positions. A GCN follows graph connections.
                </figcaption>
              </figure>
              <p>
                The graph shows which lanes are connected, but it is a picture of a single moment, and since
                congestion develops over time, the model also needs to see how conditions are changing.
              </p>
            </section>

            <section id="architecture" className="mt-14 scroll-mt-24">
              <SectionHeading number="05" title="Adding time to the prediction" />
              <p>
                Two lanes can have the same speed right now but different futures, since one may be slowing down as a
                queue forms while the other has been slow for a while and is recovering, so to tell them apart the
                model reads the road network at each moment and then looks at how those readings change.
              </p>
              <h3 className="mt-7 text-xl font-semibold">Step 1: read the network at each moment</h3>
              <p>
                At each time step, the GCN combines every lane's current features with those of its connected lanes,
                which produces a snapshot of the network, and a busy road leading into an intersection can show in
                that snapshot that a queue is coming before it reaches the lanes beyond it.
              </p>
              <h3 className="mt-7 text-xl font-semibold">Step 2: read the snapshots in order</h3>
              <p>
                A long short-term memory network (LSTM) is a model designed for sequences, so it takes the snapshots
                one after another and keeps track of what happened earlier, and because it sees the order, it can
                tell a lane that is getting worse from one that is staying the same.
              </p>
              <p>
                Each snapshot is built from these inputs:
              </p>
              <ul className="mt-4 grid gap-x-8 gap-y-2 pl-5 sm:grid-cols-2 [&_li]:list-disc">
                <li>Vehicle positions and recent lane speeds</li>
                <li>Planned routes</li>
                <li>Recent traffic observations</li>
                <li>Upcoming pickup and drop-off jobs</li>
              </ul>
              <p>
                From the sequence of snapshots, the LSTM predicts lane delay at 10, 30, 60, 120, and 240 seconds into
                the future, with each prediction covering a 10-second window, so that short horizons help a vehicle
                that is about to enter a lane and longer ones help plan routes that take a few minutes to drive.
              </p>
              <figure className="my-7 border-y border-[#d8ded8] py-4 dark:border-[#35433b]">
                <Image
                  src="/LSTM.jpeg"
                  alt="Timeline showing a history window, the current time point, and successive future prediction windows built from feature snapshots"
                  width={1694}
                  height={978}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className="h-auto w-full"
                />
                <figcaption className="mt-3 text-sm leading-6 text-[#65756c] dark:text-[#9eadA3]">
                  Recent snapshots form the history window. The model predicts delay in future windows.
                </figcaption>
              </figure>
              <p>
                A model like this learns from examples and so needs to see many queues form and clear, but a real
                fleet does not produce enough of them.
              </p>
            </section>

            <section id="training" className="mt-14 scroll-mt-24">
              <SectionHeading number="06" title="Training in simulation, then adapting to reality" />
              <p>
                Severe congestion is rare in a well-run fleet and waiting for it to happen would take a long time, so
                I modified an autonomous vehicle simulator so that vehicles follow historical lane speeds and slow
                down behind the vehicle ahead, as real vehicles do, which means queues form in simulation and each
                one becomes a training example.
              </p>
              <p>
                The simulator records vehicle movement, lane conditions, and the delay that resulted, and I train the
                model on these records before fine-tuning it with real fleet data so that it adjusts to real vehicles
                and roads, with new records added once their delay outcomes are known.
              </p>
              <h3 className="mt-7 text-xl font-semibold">Choosing what the model should predict</h3>
              <p>
                The first target I considered was a rolling 60-second average of delay, but looking 10 seconds ahead,
                that average still includes 50 seconds of delay that has already happened, so a model could score
                well by repeating recent conditions without predicting anything new.
              </p>
              <p>
                The model now predicts the delay accumulated during a future 10-second interval, which includes time
                spent waiting in a queue even if the vehicle has not left the lane and excludes the time a vehicle
                spends being loaded or unloaded, because that time is part of the job and not traffic.
              </p>
              <p>
                With a model that predicts future delay for every lane, the next question is how to use it.
              </p>
            </section>

            <section id="applications" className="mt-14 scroll-mt-24">
              <SectionHeading number="07" title="What's next: routing with predicted delay" />
              <p>
                The Predictive Delay Engine forecasts delay but does not choose routes, so the next step is to use
                those forecasts to plan routes for the whole fleet at once, aiming for the lowest estimated time of
                arrival (ETA) overall instead of for each vehicle on its own.
              </p>
              <div className="my-8 space-y-0 border-y border-[#d8ded8] dark:border-[#35433b]">
                <ApplicationRow
                  title="1. Estimate each route's ETA"
                  description="For every lane on a route, add the delay predicted for the time the vehicle will reach it to that lane's free-flow time, which gives a more realistic ETA than free-flow time alone."
                />
                <ApplicationRow
                  title="2. Choose routes for the whole fleet"
                  description="Compare combinations of routes and job assignments, and pick the one with the lowest total ETA instead of letting each vehicle take its own shortest path."
                />
                <ApplicationRow
                  title="3. Re-plan as traffic changes"
                  description="Refresh the predictions as vehicles move, so a route can change when a queue starts to form."
                />
              </div>
              <p>
                Planning for the whole fleet matters because one vehicle's choice affects the others, since a route
                that is fastest for one vehicle can add delay for every vehicle that follows it, and because the model
                takes planned routes as an input, a planner can test a candidate plan, see how much delay it would
                create, and change it before any vehicle commits to it.
              </p>
              <p>
                That is the full path, in which the engine predicts where congestion will form and a route planner
                uses those predictions to send vehicles around it, although the result still depends on which routes
                are available, how urgent each job is, and how accurate the forecasts are.
              </p>
            </section>
        </article>

        <section id="showcase" className="mx-auto mt-12 max-w-7xl scroll-mt-24">
          <figure className="border-y border-[#d8ded8] py-5 dark:border-[#35433b]">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#c25435] dark:text-[#f18a68]">
                  Interactive Replay / Paired Simulations
                </p>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-[#52645b] dark:text-[#b7c4bc]">
                  Compare sequential farthest-point dispatch against CP-SAT slot optimization using the Predictive
                  Delay Engine&apos;s lane forecasts across 7 paired scenarios (pre-entry swaps and zone-fill assignment).
                </p>
              </div>
              <a
                href="/showcase/index.html?full=1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-[#a9482e] underline decoration-[#d25c3b]/50 underline-offset-4 hover:text-[#d25c3b] dark:text-[#f18a68]"
              >
                Open full view <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
            <div className="overflow-hidden rounded-lg border border-[#294557] bg-[#081521] shadow-lg">
              <iframe
                src="/showcase/index.html?embed=1"
                title="Interactive paired simulation comparing JAS farthest-point dispatch with CP-SAT slot optimization"
                className="block h-[1180px] w-full border-0 md:h-[900px] lg:h-[820px]"
                loading="lazy"
                allow="fullscreen; clipboard-write"
              />
            </div>
            <figcaption className="mt-3 text-sm leading-6 text-[#65756c] dark:text-[#9eadA3]">
              Use the playlist to switch between pre-entry swaps and zone-fill assignment scenarios, scrub the
              timeline or jump between decisions, toggle the predicted-delay heatmap horizon, and click{" "}
              <span className="font-medium text-[#192621] dark:text-[#edf2ed]">Inspect</span> to view solver inputs.
            </figcaption>
          </figure>
        </section>

        <article className="mx-auto max-w-3xl">
          <div className="mt-10 space-y-10 leading-7">
            <section id="how-to-read-showcase" className="scroll-mt-24">
              <h3 className="text-xl font-semibold">What this showcase is meant to prove</h3>
              <p className="mt-3">
                In a one-way yard row, vehicles cannot overtake one another. If dispatch assigns the earlier arrival to
                a slot near the entrance and a later arrival to a deeper slot, the later vehicle arrives and gets stuck
                behind the first vehicle while it services its container. Every scenario above runs the{" "}
                <strong className="font-semibold">exact same traffic seed and target jobs</strong> through two policies
                side by side inside the simulator to isolate whether forecast-aware slot optimization prevents those
                blocking cascades:
              </p>
              <ul className="mt-4 space-y-2 pl-5 [&_li]:list-disc">
                <li>
                  <strong className="font-semibold">Left (blue) — Baseline control:</strong> sequential JAS
                  farthest-point dispatch with no swaps. It spaces reservations across a row without coordinating
                  arrival order.
                </li>
                <li>
                  <strong className="font-semibold">Right (mint) — CP-SAT treatment:</strong> uses the Predictive
                  Delay Engine&apos;s lane delay forecasts and arrival-order scenarios to optimize slot choices.{" "}
                  <strong className="font-semibold">Set 1 (Pre-entry swaps)</strong> starts from the same JAS base
                  assignments and only tests whether swapping queued reservations before vehicles enter the row reduces
                  waiting. <strong className="font-semibold">Set 2 (Zone-fill assignment)</strong> disables swaps and
                  compares the initial assignment decision alone.
                </li>
              </ul>
              <p className="mt-4">
                This proves the <strong className="font-semibold">assignment and swap mechanism in simulation</strong>{" "}
                under controlled, reproducible conditions — it is not a claim of live production throughput gains. In
                the results table, <strong className="font-semibold">Drop-off wait</strong> is total non-servicing
                time below 0.25 m/s (including upstream stops), and{" "}
                <strong className="font-semibold">Fleet finish</strong> is when the last target job completes.
              </p>
            </section>

            <section className="grid gap-8 border-y border-[#d8ded8] py-7 dark:border-[#35433b] sm:grid-cols-2">
              <div>
                <h3 className="text-lg font-semibold">How to read the map &amp; strips</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-6 text-[#52645b] dark:text-[#b7c4bc]">
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Solid colored lines:</span> link
                    each vehicle to its currently committed drop-off slot (blue on the control side, mint on CP-SAT).
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Dashed amber outline:</span> a{" "}
                    <em>proposed</em> swap that has not been committed to the vehicle&apos;s reservation.
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Colored lanes (heatmap):</span>{" "}
                    predicted lane delay from green (0 s) through yellow and orange to red (30+ s). Hover any colored
                    lane to inspect its delay across all forecast horizons.
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Red hatched lane:</span> an
                    explicitly recorded roadblock or lane closure (seen in scenario 03).
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Vehicle border colors:</span>{" "}
                    <span className="font-medium text-[#1673d1] dark:text-[#4ea8ff]">blue</span> moving,{" "}
                    <span className="font-medium text-[#c96a00] dark:text-[#ff9f43]">orange</span> waiting,{" "}
                    <span className="font-medium text-[#188c56] dark:text-[#39d98a]">green</span> servicing,{" "}
                    <span className="font-medium text-[#c93b3b] dark:text-[#ff6b6b]">red</span> stopped,{" "}
                    <span className="font-medium text-[#8a6d00] dark:text-[#ffde59]">yellow</span> rerouting.
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Slot strip below each map:</span>{" "}
                    shows row slots in travel order (arrow points deeper into the row). If an earlier-arriving truck sits
                    in a shallower slot than a later truck, a blocking queue is likely.
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold">How to use the controls</h3>
                <ul className="mt-3 space-y-2.5 text-sm leading-6 text-[#52645b] dark:text-[#b7c4bc]">
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Switch sets &amp; scenarios:</span>{" "}
                    use the top tabs for Set 1 (swaps) vs. Set 2 (assignment) and pick any of the 7 scenarios in the
                    playlist. Each opens directly at the first <code className="text-xs">Assignment</code> decision.
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Play &amp; jump to moments:</span>{" "}
                    press <strong className="font-medium">Play</strong> (or <kbd className="rounded border border-[#d8ded8] px-1 text-xs dark:border-[#35433b]">Space</kbd>),
                    change speed (1×–50×), or use <strong className="font-medium">Next decision</strong> (
                    <kbd className="rounded border border-[#d8ded8] px-1 text-xs dark:border-[#35433b]">[</kbd> /{" "}
                    <kbd className="rounded border border-[#d8ded8] px-1 text-xs dark:border-[#35433b]">]</kbd>) and the
                    chapter buttons (<strong className="font-medium">Assignment</strong>,{" "}
                    <strong className="font-medium">Decision</strong>, <strong className="font-medium">Service</strong>,{" "}
                    <strong className="font-medium">Results →</strong>).
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Explore the forecast:</span>{" "}
                    switch the <strong className="font-medium">Heatmap</strong> dropdown between{" "}
                    <em>CP-SAT input</em> (horizon matching the selected vehicle&apos;s ETA), <em>Auto · cycle all</em>,{" "}
                    <em>Peak · all horizons</em>, or a fixed horizon.
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Follow one vehicle:</span> click
                    any vehicle marker, slot cell, or the <strong className="font-medium">Linked</strong> selector to
                    highlight that vehicle across both synchronized maps. Use <strong className="font-medium">Row</strong>{" "}
                    to zoom straight into the target slots.
                  </li>
                  <li>
                    <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">Audit the solver:</span> click{" "}
                    <strong className="font-medium">Inspect ↗</strong> on either card (or press{" "}
                    <kbd className="rounded border border-[#d8ded8] px-1 text-xs dark:border-[#35433b]">I</kbd>) to see
                    free-flow ETAs, predicted delays, ETA scenarios, arrival order, and the exact decision trace.
                  </li>
                </ul>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold">Measured results across all 7 scenarios</h3>
              <p className="mt-3 text-sm leading-6 text-[#52645b] dark:text-[#b7c4bc]">
                Every scenario is a clean, validated pair. Positive values mean CP-SAT finished with less wait or
                earlier fleet completion. Notice scenario 07: global assignment cuts drop-off wait by{" "}
                <strong className="font-semibold text-[#192621] dark:text-[#edf2ed]">33.8%</strong> (77.6 vehicle-s),
                even though the last vehicle finishes 34.4 s later — illustrating the real trade-off between queue
                waiting and routing/service order across two rows.
              </p>
              <div className="mt-4 overflow-x-auto border-y border-[#d8ded8] dark:border-[#35433b]">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#d8ded8] text-xs uppercase tracking-[0.08em] text-[#52645b] dark:border-[#35433b] dark:text-[#aebdb4]">
                      <th className="py-2.5 pr-4 font-semibold">Scenario</th>
                      <th className="py-2.5 pr-4 font-semibold">Set</th>
                      <th className="py-2.5 pr-4 text-right font-semibold">Wait (JAS → CP-SAT)</th>
                      <th className="py-2.5 pr-4 text-right font-semibold">Wait saved</th>
                      <th className="py-2.5 text-right font-semibold">Finish delta</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e4e8e4] tabular-nums dark:divide-[#28332d]">
                    {[
                      ["01 · Reorder farthest-point fill", "Swaps", "52.8 → 0.0 s", "52.8 s (100%)", "77.8 s faster"],
                      ["02 · Exchange after loop", "Swaps", "28.4 → 17.8 s", "10.6 s (37.3%)", "26.2 s faster"],
                      ["03 · Truck E + 180s blockage", "Swaps", "754.0 → 704.2 s", "49.8 s (6.6%)", "71.6 s faster"],
                      ["04 · Fill 4 slots (FIFO)", "Assign", "33.6 → 0.0 s", "33.6 s (100%)", "58.2 s faster"],
                      ["05 · Fill 5 slots (staggered)", "Assign", "13.0 → 0.0 s", "13.0 s (100%)", "24.2 s faster"],
                      ["06 · Converging 6-truck peak", "Assign", "21.0 → 7.4 s", "13.6 s (64.8%)", "11.6 s faster"],
                      ["07 · Balance 6 across 2 rows", "Assign", "229.4 → 151.8 s", "77.6 s (33.8%)", "34.4 s longer"],
                    ].map(([name, group, wait, saved, finish]) => (
                      <tr key={name}>
                        <td className="py-2.5 pr-4 font-medium">{name}</td>
                        <td className="py-2.5 pr-4 text-[#52645b] dark:text-[#aebdb4]">{group}</td>
                        <td className="py-2.5 pr-4 text-right text-[#52645b] dark:text-[#aebdb4]">{wait}</td>
                        <td className="py-2.5 pr-4 text-right font-semibold text-[#188c56] dark:text-[#6ce3cb]">{saved}</td>
                        <td className={`py-2.5 text-right ${finish.includes("longer") ? "text-[#a9482e] dark:text-[#f18a68]" : "text-[#52645b] dark:text-[#aebdb4]"}`}>
                          {finish}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#65756c] dark:text-[#9eadA3]">
                Tip: jump straight to <strong className="font-medium">Results →</strong> in the player at any time to
                inspect the per-vehicle route, wait, and cycle-time breakdown for that scenario. A leading vehicle&apos;s
                own service may be excluded from its optimizer delay input when that self-delay is not caused by
                upstream traffic.
              </p>
            </section>
          </div>

            <footer className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-[#d8ded8] pt-6 dark:border-[#35433b]">
              <p className="text-sm text-[#65756c] dark:text-[#9eadA3]">Predictive Delay Engine / Autonomous fleet systems</p>
              <Link
                href="/#portfolio"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#a9482e] hover:text-[#d25c3b] dark:text-[#f18a68]"
              >
                Explore my projects <ArrowUpRight className="h-4 w-4" />
              </Link>
            </footer>
        </article>
      </div>
    </main>
  )
}

function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="mb-5 flex items-baseline gap-4">
      <span className="text-xs font-semibold tracking-[0.12em] text-[#c25435] dark:text-[#f18a68]">{number}</span>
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
    <figure className={`min-w-0 border-y border-[#d8ded8] py-4 dark:border-[#35433b] ${className ?? ""}`}>
      <div className="relative aspect-video overflow-hidden bg-[#202622]">{children}</div>
      <figcaption className="pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.13em] text-[#c25435] dark:text-[#f18a68]">
          {number} / {title}
        </p>
        <p className="mt-2 text-sm leading-6 text-[#52645b] dark:text-[#b7c4bc]">{description}</p>
      </figcaption>
    </figure>
  )
}

function DelayLane({
  label,
  delay,
  tone,
  vehiclePositions,
}: {
  label: string
  delay: string
  tone: "green" | "red"
  vehiclePositions: string[]
}) {
  const laneColor = tone === "green" ? "bg-[#20a34a]" : "bg-[#d64b3b]"

  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#52645b] dark:text-[#b7c4bc]">{label}</span>
        <span className="font-semibold text-[#192621] dark:text-[#edf2ed]">{delay}</span>
      </div>
      <div className="relative h-12 overflow-hidden bg-[#26312b]">
        <div className={`absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 ${laneColor}`} />
        <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/60" />
        {vehiclePositions.map((position, index) => (
          <span
            key={`${position}-${index}`}
            className="absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#1673d1] shadow-sm"
            style={{ left: position }}
          />
        ))}
        <span className="absolute right-2 top-1/2 z-10 h-6 w-6 -translate-y-1/2 rounded-full border-2 border-white/90" />
      </div>
    </div>
  )
}

function RoadVehicle({ position, color, index }: { position: string; color: string; index: number }) {
  return (
    <div
      aria-hidden="true"
      className="absolute left-0 top-[56%] z-10 h-7 w-12 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-white/80 shadow-md"
      style={{ left: position }}
    >
      <div className={`absolute inset-0 rounded-md ${color}`} />
      <div className="absolute right-1 top-1/2 h-3 w-5 -translate-y-1/2 rounded-sm bg-[#dcecf2]/90" />
      <div className="absolute right-0 top-1/2 h-2 w-1 -translate-y-1/2 rounded-l bg-white" />
      <span className="sr-only">Vehicle {index + 1} in the queue</span>
    </div>
  )
}

function ApplicationRow({ title, description }: { title: string; description: string }) {
  return (
    <div className="grid gap-2 border-b border-[#d8ded8] py-5 last:border-0 dark:border-[#35433b] sm:grid-cols-[190px_1fr] sm:gap-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-base">{description}</p>
    </div>
  )
}