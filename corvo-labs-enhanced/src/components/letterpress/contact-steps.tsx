/**
 * What-happens-next steps for the contact sections (Jake round-four review):
 * value framing lives in the left column as plain typography — coral
 * numerals, no box — so it balances the form card instead of cluttering it.
 * Server component; qualitative wording only, no response-time promises.
 */
export function ContactSteps() {
    return (
        <ol className="contact-steps" aria-label="What happens next">
            <li>
                <b>1.</b>
                <span>You describe what&rsquo;s stuck.</span>
            </li>
            <li>
                <b>2.</b>
                <span>I reply with a first read on your funnel.</span>
            </li>
            <li>
                <b>3.</b>
                <span>If it&rsquo;s a fit, we book 30 minutes.</span>
            </li>
        </ol>
    )
}
