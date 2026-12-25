import { expect, test } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

const key = "micrantha.color-scheme"
const carrier = "data-phyllotaxis-scheme"

test("System follows live preferences, explicit settings persist and reset", async ({
  page,
  context,
}) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.emulateMedia({ colorScheme: "light" })
  await page.goto("/research")
  const html = page.locator("html")
  const control = page.getByRole("combobox", { name: "Color scheme" })
  const canvas = () =>
    html.evaluate((element) => getComputedStyle(element).backgroundColor)
  const light = await canvas()
  await expect(control).toHaveValue("system")
  expect(await html.getAttribute(carrier)).toBeNull()
  await page.emulateMedia({ colorScheme: "dark" })
  await expect.poll(canvas).not.toBe(light)
  const dark = await canvas()
  await control.focus()
  await control.press("Home")
  await control.press("ArrowDown")
  await control.press("Enter")
  await expect(html).toHaveAttribute(carrier, "light")
  expect(await canvas()).toBe(light)
  const tab = await context.newPage()
  await tab.goto("/blog")
  await expect(tab.locator("html")).toHaveAttribute(carrier, "light")
  await page.emulateMedia({ colorScheme: "light" })
  await control.selectOption("dark")
  await expect(tab.locator("html")).toHaveAttribute(carrier, "dark")
  await page.reload()
  await expect(control).toHaveValue("dark")
  expect(await canvas()).toBe(dark)
  await control.selectOption("system")
  await expect(tab.locator("#color-scheme")).toHaveValue("system")
  expect(await html.getAttribute(carrier)).toBeNull()
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBeNull()
  expect(await canvas()).toBe(light)
  expect(errors).toEqual([])
})

test("unavailable storage still permits an in-document choice", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("denied")
      },
    })
  })
  await page.goto("/blog")
  expect(await page.locator("html").getAttribute(carrier)).toBeNull()
  await page.locator("#color-scheme").selectOption("dark")
  await expect(page.locator("html")).toHaveAttribute(carrier, "dark")
})

for (const scheme of ["light", "dark"] as const) {
  test(
    scheme + " applies before hydration and passes route checks",
    async ({ page }) => {
      await page.emulateMedia({
        colorScheme: scheme === "light" ? "dark" : "light",
        reducedMotion: "reduce",
      })
      await page.addInitScript(
        ([k, v]) => localStorage.setItem(k, v),
        [key, scheme],
      )
      await page.route("**/build/**", (route) =>
        route.request().resourceType() === "script"
          ? route.abort()
          : route.continue(),
      )
      for (const path of [
        "/",
        "/research",
        "/blog",
        "/blog/ai-pipelines-need-control-boundaries",
        "/privacy",
        "/missing-theme-route",
      ]) {
        const response = await page.goto(path)
        expect(response?.status()).toBe(
          path === "/missing-theme-route" ? 404 : 200,
        )
        const policy = response?.headers()["content-security-policy"]
        const blocked = policy?.includes("script-src 'none'")
        expect(await page.locator("html").getAttribute(carrier), path).toBe(
          blocked ? null : scheme,
        )
        const { violations } = await new AxeBuilder({ page }).analyze()
        expect(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          path,
        ).toEqual([])
      }
    },
  )
}

test("invalid storage falls back to System with visible keyboard focus in forced colors", async ({
  page,
}) => {
  await page.addInitScript((k) => localStorage.setItem(k, "invalid"), key)
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" })
  await page.goto("/research")
  const control = page.getByRole("combobox", { name: "Color scheme" })
  await expect(control).toHaveValue("system")
  expect(await page.locator("html").getAttribute(carrier)).toBeNull()
  await page.keyboard.press("Tab")
  await control.focus()
  await expect(control).toBeFocused()
  await expect(control).toHaveCSS("opacity", "1")
  await expect(control).toHaveCSS("outline-style", "solid")
})

test("hydrated diagrams and the carbon badge retain contrast in dark mode", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/blog/governance-native-engineering-control-plane")
  const diagram = page.locator("[data-mermaid-rendered]").first()
  const label = diagram.locator(".nodeLabel p").first()
  await expect(label).toBeVisible({ timeout: 15000 })
  await expect(diagram).toHaveCSS("color-scheme", "light")
  const ink = await label.evaluate((el) => getComputedStyle(el).color)
  await page.emulateMedia({ colorScheme: "light" })
  await expect(label).toHaveCSS("color", ink)
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/philosophy")
  await expect(
    page.getByRole("link", { name: "Website Carbon", exact: true }),
  ).toBeVisible()
  const { violations } = await new AxeBuilder({ page })
    .include(".carbonbadge")
    .analyze()
  expect(violations).toEqual([])
})

test("keyboard scheme selection stays inside the navigation at enlarged text", async ({
  page,
}) => {
  await page.goto("/research")
  const control = page.getByRole("combobox", { name: "Color scheme" })
  await page.keyboard.press("Tab")
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value
      }, size)
      await control.focus()
      const fits = await control.evaluate((element) => {
        const rect = element.getBoundingClientRect()
        return (
          rect.left >= 0 &&
          rect.right <= innerWidth &&
          document.documentElement.scrollWidth <= innerWidth &&
          [
            ...document.querySelectorAll(
              'nav[aria-label="Primary"] a, nav[aria-label="Primary"] summary',
            ),
          ].every((link) => {
            if (link.matches("details:not([open]) a")) return true
            const box = link.getBoundingClientRect()
            return (
              !box.width ||
              box.right <= rect.left ||
              box.left >= rect.right ||
              box.bottom <= rect.top ||
              box.top >= rect.bottom
            )
          })
        )
      })
      expect(fits, width + "px at " + size).toBe(true)
    }
  }
})
