// The CV as a page, printed by scripts/build-cv.mjs to the PDF that's emailed
// on request. Not on the public site: there it renders the 404 (src/cv/flags.ts).
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CvPageShell } from '@/cv/CvPage'
import { SHOW_CV } from '@/cv/flags'
import { cvUpdated } from '@/cv/updated'
import { OU, longMonthYear } from '@/data/path'

export const metadata: Metadata = {
  title: 'Matthew Kay · CV',
  robots: { index: false, follow: false },
}

export default async function CvPage() {
  if (!SHOW_CV) notFound()
  // The CV (and the site) say the Open University starts in February 2027. Once that's past, only Matthew
  // knows what's true now, so the CV stops building until src/data/path.ts says it (see the note there).
  if (Date.now() >= Date.parse(OU.checkBy)) {
    throw new Error(`The CV says ${OU.school} starts in ${longMonthYear(OU.start)}, and ${OU.checkBy} has passed. Update OU in src/data/path.ts (and the copy that quotes it) to what's true now.`)
  }
  return <CvPageShell updated={await cvUpdated()} />
}
