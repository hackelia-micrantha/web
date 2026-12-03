import type { MetaFunction } from "@remix-run/node"
import { useEffect, useState } from "react"
import { PageTitle } from "~/components"
import { buildPageMeta } from "~/utils/seo"

type WebsiteCarbonBadgeComponent =
  (typeof import("react-websitecarbon-badge"))["WebsiteCarbonBadge"]

export const meta: MetaFunction = () =>
  buildPageMeta({
    title: "Philosophy",
    description:
      "Micrantha's philosophy on building software with quality, time, and cost in balance.",
    path: "/philosophy",
  })

const Philosophy = () => {
  const [mounted, setMounted] = useState(false)
  const [WebsiteCarbonBadge, setWebsiteCarbonBadge] =
    useState<WebsiteCarbonBadgeComponent | null>(null)

  useEffect(() => {
    setMounted(true)

    let isActive = true

    void import("react-websitecarbon-badge")
      .then((module) => {
        if (isActive) {
          setWebsiteCarbonBadge(() => module.WebsiteCarbonBadge)
        }
      })
      .catch(() => {})

    return () => {
      isActive = false
    }
  }, [])

  return (
    <div>
      <PageTitle
        title="Philosophy"
        subtitle="Work that compounds through clear tradeoffs, iterative delivery, and durable foundations."
      />

      <div className="space-y-12">
        <section className="space-y-4">
          <h2 className="text-xl">Purpose</h2>
          <p>
            Micrantha aims to build durable software services that are private,
            secure, functional, and continuously learning.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl">Triangle</h2>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_397px] lg:items-start">
            <div className="space-y-4">
              <p>
                Software is built iteratively inside a project triangle of{" "}
                <b>quality</b>, <b>time</b>, and <b>cost</b>. The work improves
                when those tradeoffs are explicit instead of implied.
              </p>
              <p>
                The traditional iron triangle is treated as a management
                constraint, not a slogan. Calathea exists to make that
                constraint operational: it helps decide what work deserves focus
                now, what should wait, and what should be corrected when reality
                changes.
              </p>
              <p>
                For the people at Micrantha, that process is shaped by{" "}
                <b>enjoyment</b>
                <sub>
                  <a id="ref-enjoyment" href="#footnote-1">
                    1
                  </a>
                </sub>
                , <b>enthusiasm</b>
                <sub>
                  <a id="ref-enthusiasm" href="#footnote-2">
                    2
                  </a>
                </sub>{" "}
                and <b>acceptance</b>
                <sub>
                  <a id="ref-acceptance" href="#footnote-3">
                    3
                  </a>
                </sub>
                .
              </p>
              <div className="space-y-2 text-sm text-gray-700">
                <p id="footnote-1">
                  [1] <b>Enjoyment → Quality</b>: quality work is enjoyable to
                  build and maintain.
                </p>
                <p id="footnote-2">
                  [2] <b>Enthusiasm → Time</b>: motivated teams sustain effort
                  and momentum longer.
                </p>
                <p id="footnote-3">
                  [3] <b>Acceptance → Cost</b>: real constraints demand
                  deliberate tradeoffs.
                </p>
              </div>
            </div>

            <img
              src="/img/project-management-triangle-venn-diagram.svg"
              alt="Project management triangle diagram"
              width="397"
              height="420"
              loading="lazy"
              decoding="async"
              className="mx-auto"
            />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl">Composition</h2>
          <p>
            Small tools should do one thing clearly, expose stable contracts,
            and remain useful on their own. They become more capable when they
            can be combined without hiding where responsibility, trust, or
            authority lives.
          </p>
          <p>
            Micrantha follows the Unix tradition where it fits: programs accept
            structured input, produce structured output, and compose through
            ordinary process boundaries. The same domain contracts should also
            survive when those tools are used through services, automation, or
            agent orchestration. Transport can change; meaning should not.
          </p>
          <p>
            Orchestration is therefore a consumer of capabilities rather than
            the owner of them. A supervisor may coordinate context, model
            selection, execution, evidence, and governance, but the underlying
            tools remain independently understandable, testable, and reusable.
            Composition should increase capability without quietly increasing
            authority.
          </p>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl">Naming</h2>
          <p>
            Micrantha names work according to the kind of thing it is. The names
            are a lightweight taxonomy: they make the role of a project easier
            to remember without turning the system into a rigid brand scheme.
          </p>
          <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <dt className="font-bold">Plants and flowers</dt>
              <dd>
                Software systems, services, and tools are usually named from
                living things. Anthesis, Calathea, Bluebell, Amaryllis, and
                Myosotis belong to this line.
              </dd>
            </div>
            <div>
              <dt className="font-bold">Elements</dt>
              <dd>
                Hardware hosts and the systems that grow around them use names
                from the periodic table. Dubnium began as the local
                server/workstation name and now identifies Micrantha&apos;s
                agentic development distribution; Zirconium names the phone, and
                Technetium names the laptop.
              </dd>
            </div>
            <div>
              <dt className="font-bold">Gardens</dt>
              <dd>
                Collections, operating contexts, and supporting environments use
                garden language because they contain the conditions that let the
                work grow.
              </dd>
            </div>
            <div>
              <dt className="font-bold">Laboratory</dt>
              <dd>
                Active experiments live in the laboratory until their purpose,
                constraints, and tradeoffs are clear enough to keep or recycle.
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl">Metaphor</h2>
          <p>
            The working metaphor is gardening: software grows through repeated
            care, environmental support, and patient cultivation over time.
          </p>
          <dl className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <dt className="font-bold">Flower</dt>
              <dd>Code names for solutions.</dd>
            </div>
            <div>
              <dt className="font-bold">Soil</dt>
              <dd>The groundwork that helps produce a solution.</dd>
            </div>
            <div>
              <dt className="font-bold">Seed</dt>
              <dd>The design of a solution.</dd>
            </div>
            <div>
              <dt className="font-bold">Water</dt>
              <dd>The flow of resources around a solution.</dd>
            </div>
            <div>
              <dt className="font-bold">Bucket of work</dt>
              <dd>
                A high-level body of work, comparable to an Agile epic, that
                gathers related stories and tasks around a meaningful outcome.
                Like a bucket carrying water to a garden, it organizes the
                effort and resources that help a project grow.
              </dd>
            </div>
            <div>
              <dt className="font-bold">Sunlight</dt>
              <dd>The viability and visibility of a solution.</dd>
            </div>
            <div>
              <dt className="font-bold">Garden</dt>
              <dd>A collection of soil, seeds, and flowers.</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl">Cultivation</h2>
          <p>
            Water brings life to a garden, but its value depends on where it is
            directed. Buckets of work help direct human and artificial
            intelligence toward meaningful outcomes.
          </p>
          <p>
            Each bucket is cultivated through cycles of planning, execution,
            verification, reflection, and learning. AI can accelerate
            cultivation; human intention, evidence, and governance determine its
            direction.
          </p>
          <p>
            The objective is not to produce more work, but to grow something
            worth sustaining.
          </p>
        </section>

        <div className="flex items-center justify-center border-t border-gray-200 pt-8">
          <img
            alt="Micrantha wordmark"
            src="/img/micrantha.png"
            width="580"
            height="214"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>

      {mounted && WebsiteCarbonBadge ? (
        <div className="mt-8">
          <WebsiteCarbonBadge
            url="https://micrantha.com"
            co2="0.003"
            percentage="97"
          />
        </div>
      ) : null}
    </div>
  )
}

export default Philosophy
