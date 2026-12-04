/**
 * Services engagement-model section, server-rendered.
 *
 * KNOWN COPY DEBT (flagged, deliberate): this section still carries the
 * legacy pricing ranges from the pre-rebuild page. Removing public pricing
 * is a locked decision, but the copy itself is owned by the commercial-pages
 * PR, which swaps in the approved Direction A copy. Do not relaunch this
 * page without that PR.
 */
export function ServicesEngagementModel() {
  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div>
            <h2 className="text-display text-4xl md:text-5xl xl:text-6xl text-gray-900 mb-6">
              Our Engagement Model
            </h2>
            <p className="text-body text-xl text-gray-600 mb-12 leading-relaxed">
              Transparent pricing and clear project timelines ensure successful outcomes.
            </p>
          </div>

          <div className="bg-white rounded-xl p-8 md:p-12 shadow-sm">
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div>
                <h3 className="text-lg font-semibold text-black mb-2">Discovery Phase</h3>
                <p className="text-gray-600">Free initial consultation and needs assessment</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-black mb-2">Implementation</h3>
                <p className="text-gray-600">Fixed-price project with clear deliverables</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-black mb-2">Ongoing Support</h3>
                <p className="text-gray-600">Monthly retainers available for optimization</p>
              </div>
            </div>

            <div className="border-t pt-8">
              <p className="text-gray-600 mb-4">
                Most projects range from <span className="font-bold text-black">$50,000 - $200,000</span> depending on scope and complexity.
              </p>
              <p className="text-sm text-gray-500">
                Custom pricing available for enterprise clients and multi-facility implementations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
