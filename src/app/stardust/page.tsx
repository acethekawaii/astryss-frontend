import { Metadata } from 'next'

import StardustBoard from './components/stardust-board'

export const metadata: Metadata = {
  title: 'Stardust - astryss*',
  description: 'A shared pixel board. Place one, wait, place another. Everyone sees it.',
}

export default function StardustPage() {
  return (
    <main className="main-container pt-22 pb-8 md:pt-28">
      <StardustBoard />
    </main>
  )
}
