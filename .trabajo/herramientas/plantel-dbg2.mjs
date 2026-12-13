export default async (page, u) => {
  await u.crear();
  let err = null; try { await page.locator('#enPl .en-cards .en-card').first().click({ timeout: 3000 }) } catch (e) { err = String(e.message).slice(0, 300) }
  return { err, hoja: await page.evaluate(() => document.body.classList.contains('fx-hoja')) };
};
