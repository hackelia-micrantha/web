import { expect, test } from "@playwright/test"

test("skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/")

  await page.keyboard.press("Tab")
  const skipLink = page.getByRole("link", { name: "Skip to content" })
  await expect(skipLink).toBeFocused()

  await page.keyboard.press("Enter")
  await expect(page.locator("main#content")).toBeFocused()
})

test("desktop navigation exposes the current route", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Desktop navigation is visible only in the desktop project.",
  )

  await page.setViewportSize({ width: 768, height: 900 })
  await page.goto("/solutions")
  const navigation = page.getByRole("navigation", { name: "Primary" })

  const projects = navigation.locator(
    'summary[aria-controls="projects-navigation"]',
  )
  const about = navigation.locator('summary[aria-controls="about-navigation"]')
  await expect(projects.locator("..")).not.toHaveAttribute("open", "")
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(768)
  await projects.focus()
  await page.keyboard.press("Enter")
  await expect(projects.locator("..")).toHaveAttribute("open", "")
  const solutions = navigation.getByRole("link", {
    name: "Solutions",
    exact: true,
  })
  await expect(solutions).toHaveAttribute("aria-current", "page")
  await expect(
    navigation.getByRole("link", { name: "Laboratory", exact: true }),
  ).toBeVisible()
  await expect(
    navigation.getByRole("link", { name: "Compost", exact: true }),
  ).toBeVisible()
  await solutions.focus()
  await page.keyboard.press("Escape")
  await expect(projects.locator("..")).not.toHaveAttribute("open", "")
  await expect(projects).toBeFocused()
  await about.click()
  await expect(about.locator("..")).toHaveAttribute("open", "")
  await expect(
    navigation.getByRole("link", { name: "Philosophy", exact: true }),
  ).toBeVisible()
  await expect(
    navigation.getByRole("link", { name: "Support", exact: true }),
  ).toBeVisible()
  await projects.click()
  await expect(about.locator("..")).not.toHaveAttribute("open", "")
  await expect(
    navigation.getByRole("link", { name: "Research", exact: true }),
  ).toBeVisible()
  await expect(
    navigation.getByRole("link", { name: "Services", exact: true }),
  ).not.toHaveAttribute("aria-current", "page")
})

test("mobile navigation supports keyboard dismissal and route changes", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile-chromium",
    "Mobile disclosure behavior is exercised in the mobile project.",
  )

  await page.goto("/")
  const navigation = page.getByRole("navigation", { name: "Primary" })
  const disclosure = navigation.locator("details[data-mobile-navigation]")
  const trigger = disclosure.locator(":scope > summary")

  await expect(trigger).toHaveAccessibleName("Navigation menu")
  await trigger.focus()
  await page.keyboard.press("Enter")
  await expect(disclosure).toHaveAttribute("open", "")

  const projects = disclosure.locator("#mobile-projects-navigation")
  const projectsTrigger = disclosure.locator(
    'summary[aria-controls="mobile-projects-navigation"]',
  )
  const aboutTrigger = disclosure.locator(
    'summary[aria-controls="mobile-about-navigation"]',
  )
  await expect(projects).toBeHidden()
  await expect(projectsTrigger).toBeVisible()
  await expect(aboutTrigger).toBeVisible()
  await projectsTrigger.focus()
  await page.keyboard.press("Enter")
  const solutionsLink = projects.getByRole("link", { name: "Solutions" })
  await expect(solutionsLink).toBeVisible()
  await aboutTrigger.click()
  await expect(projects).toBeHidden()
  await projectsTrigger.click()
  await expect(solutionsLink).toBeVisible()
  await expect(
    navigation.getByRole("link", { name: "Research", exact: true }),
  ).toBeVisible()
  await solutionsLink.focus()
  await page.keyboard.press("Escape")
  await expect(projects).toBeHidden()
  await expect(projectsTrigger).toBeFocused()
  await expect(disclosure).toHaveAttribute("open", "")
  await page.keyboard.press("Escape")
  await expect(disclosure).not.toHaveAttribute("open", "")
  await expect(trigger).toBeFocused()

  await trigger.click()
  await projectsTrigger.click()
  await solutionsLink.click()
  await expect(page).toHaveURL(/\/solutions$/)

  const updatedNavigation = page.getByRole("navigation", { name: "Primary" })
  const updatedDisclosure = updatedNavigation.locator(
    "details[data-mobile-navigation]",
  )
  const updatedTrigger = updatedDisclosure.locator(":scope > summary")

  await expect(updatedDisclosure).not.toHaveAttribute("open", "")
  await updatedTrigger.click()
  await updatedDisclosure
    .locator('summary[aria-controls="mobile-projects-navigation"]')
    .click()
  await expect(
    updatedNavigation.getByRole("link", {
      name: "Solutions",
      exact: true,
    }),
  ).toHaveAttribute("aria-current", "page")
})

test("mobile menu remains inside a 320px viewport", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "mobile-chromium",
    "Narrow mobile behavior is exercised in the mobile project.",
  )

  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto("/")

  const navigation = page.getByRole("navigation", { name: "Primary" })
  const disclosure = navigation.locator("details[data-mobile-navigation]")
  await disclosure.locator(":scope > summary").click()

  const panel = page.locator("#mobile-navigation")
  await expect(disclosure).toHaveAttribute("open", "")
  await expect(panel).toBeVisible()
  const bounds = await panel.boundingBox()

  expect(bounds).not.toBeNull()
  expect(bounds?.x ?? -1).toBeGreaterThanOrEqual(0)
  expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(320)

  const hasDocumentOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  )
  expect(hasDocumentOverflow).toBe(false)
})

test("mobile navigation remains usable without JavaScript", async ({
  browser,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "The no-JavaScript contract only needs one browser-project assertion.",
  )

  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  })

  try {
    const page = await context.newPage()
    await page.goto("/")

    const navigation = page.getByRole("navigation", { name: "Primary" })
    const disclosure = navigation.locator("details[data-mobile-navigation]")
    const trigger = disclosure.locator(":scope > summary")

    await expect(trigger).toHaveAccessibleName("Navigation menu")
    await trigger.click()
    await expect(disclosure).toHaveAttribute("open", "")

    await disclosure
      .locator('summary[aria-controls="mobile-projects-navigation"]')
      .click()
    const solutionsLink = navigation.getByRole("link", {
      name: "Solutions",
      exact: true,
    })
    await expect(solutionsLink).toBeVisible()
    await solutionsLink.click()
    await expect(page).toHaveURL(/\/solutions$/)
  } finally {
    await context.close()
  }
})

test("reduced-motion preference suppresses decorative movement", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Reduced-motion styling only needs one browser-project assertion.",
  )

  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")

  const primaryButton = page
    .getByRole("link", { name: "Request a consultation" })
    .first()
  const maxTransitionDurationMs = await primaryButton.evaluate((element) => {
    const durations = getComputedStyle(element)
      .transitionDuration.split(",")
      .map((value) => value.trim())
      .map((value) =>
        value.endsWith("ms")
          ? Number.parseFloat(value)
          : Number.parseFloat(value) * 1000,
      )

    return Math.max(...durations)
  })

  expect(maxTransitionDurationMs).toBeLessThanOrEqual(1)
  await primaryButton.hover()
  await expect(primaryButton).toHaveCSS("transform", "none")

  const interactiveCard = page.locator(".interactive-card").first()
  await interactiveCard.hover()
  await expect(interactiveCard).toHaveCSS("transform", "none")
})

for (const path of [
  "/research",
  "/blog/ai-pipelines-need-control-boundaries",
]) {
  test(`enlarged text reflows at 320px on ${path}`, async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-chromium")
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto(path)
    await expect(
      page.getByRole("main").getByRole("heading", { level: 1 }),
    ).toBeVisible()
    const toggle = page.locator("[data-mobile-navigation] > summary")
    const menu = page.locator("#mobile-navigation")

    await page.evaluate(() => {
      document.documentElement.style.setProperty(
        "font-size",
        "200%",
        "important",
      )
    })
    for (const spacing of [false, true]) {
      if (spacing) {
        await page.evaluate(() => {
          for (const element of document.querySelectorAll<HTMLElement>("*")) {
            element.style.setProperty("line-height", "1.5", "important")
            element.style.setProperty("letter-spacing", "0.12em", "important")
            element.style.setProperty("word-spacing", "0.16em", "important")
            if (element.tagName === "P") {
              element.style.setProperty("margin-bottom", "2em", "important")
            }
          }
        })
      }
      for (const open of [false, true]) {
        if (open) await toggle.click()
        await expect(menu).toBeVisible({ visible: open })
        const overflow = await page.evaluate(() => {
          const root = document.documentElement
          return root.scrollWidth - root.clientWidth
        })
        expect(overflow, `spacing=${spacing}, menu open=${open}`).toBe(0)
        const bounds = await (open ? menu : toggle).boundingBox()
        expect(bounds?.x ?? -1).toBeGreaterThanOrEqual(0)
        expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(320)
      }
      await toggle.click()
    }
  })
}
