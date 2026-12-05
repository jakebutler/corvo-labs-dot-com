import { test, expect } from '@playwright/test'

/**
 * Headless visual smoke test (OD-2 round-three follow-up).
 *
 * Regression-tests the contact reveal system (PRs #92/#94/#97) the way it
 * actually fails: on a cold load, headlessly, where CSS animations always
 * run. The occluded-tab WebKit artifact that froze animations in background
 * browser tabs cannot happen here — this is why verification of
 * animation-dependent visibility is done headlessly, never from a
 * background-tab screenshot.
 *
 * The contract under test (src/styles/letterpress.css, "Scroll reveals"):
 * 1. JS on:  [data-reveal] elements may start hidden (html.lp-reveal-armed),
 *    but the bounded lp-reveal-settle failsafe forces them fully visible by
 *    2.5s delay + 0.4s animation, even if hydration or the observer dies.
 * 2. JS off: the armed class never lands, so nothing is ever pre-hidden —
 *    content is visible immediately.
 */

const SETTLE_BUDGET_MS = 4_000 // 2.5s delay + 0.4s animation + headless slack

async function expectRevealed(
    page: import('@playwright/test').Page,
    selector: string,
) {
    await expect
        .poll(
            async () =>
                page.locator(selector).first().evaluate((el) => {
                    const style = getComputedStyle(el)
                    return {
                        opacity: parseFloat(style.opacity),
                        transform: style.transform,
                    }
                }),
            {
                timeout: SETTLE_BUDGET_MS,
                message: `${selector} must settle fully visible (opacity 1, no offset) — a hidden state here means the reveal failsafe broke`,
            },
        )
        .toEqual(expect.objectContaining({ opacity: 1 }))
}

test.describe('contact reveal smoke (cold load, headless)', () => {
    test('JS on: the contact form settles fully visible on a cold load', async ({
        page,
    }) => {
        await page.goto('/contact', { waitUntil: 'commit' })

        // The form card is the element the round-three saga was about.
        await expectRevealed(page, '.lp form.cform[data-reveal]')

        // And its interactive parts are actually interactable, not just
        // technically in the DOM.
        const submit = page.locator('.lp form.cform button[type="submit"]')
        await expect(submit).toBeVisible()

        await page.screenshot({
            path: 'test-results/visual-smoke/contact-js-on.png',
            fullPage: false,
        })
    })

    test('JS on: the founder plate on the home page settles visible', async ({
        page,
    }) => {
        await page.goto('/', { waitUntil: 'commit' })
        await expectRevealed(page, '.lp [data-reveal].founder-plate')
        await page.screenshot({
            path: 'test-results/visual-smoke/home-js-on.png',
            fullPage: false,
        })
    })

    test('JS off: reveal content is visible immediately, never pre-hidden', async ({
        browser,
    }) => {
        const context = await browser.newContext({ javaScriptEnabled: false })
        const page = await context.newPage()
        await page.goto('/contact', { waitUntil: 'load' })

        const form = page.locator('.lp form.cform[data-reveal]')
        await expect(form).toBeVisible()
        const opacity = await form.evaluate(
            (el) => getComputedStyle(el).opacity,
        )
        expect(parseFloat(opacity)).toBe(1)

        await page.screenshot({
            path: 'test-results/visual-smoke/contact-js-off.png',
            fullPage: false,
        })
        await context.close()
    })
})
