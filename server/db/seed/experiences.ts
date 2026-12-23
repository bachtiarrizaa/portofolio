import { NodePgDatabase } from 'drizzle-orm/node-postgres'
import { experiences } from '../schema/experiences'

export async function experiencesSeed(db: NodePgDatabase) {
  const created = await db
    .insert(experiences)
    .values([
      {
        company: 'Acme Studio',
        position: 'Frontend Developer',
        location: 'Jakarta, Indonesia',
        description: 'Build and maintain web dashboards with Vue and Nuxt.',
        startedOn: '2024-01-01',
        endedOn: null,
      },
      {
        company: 'Nusantara Digital',
        position: 'Web Developer Intern',
        location: null,
        description: 'Helped build landing pages and internal tools.',
        startedOn: '2023-06-01',
        endedOn: '2023-12-01',
      },
    ])
    .onConflictDoNothing()
    .returning({ id: experiences.id })

  console.log(`experiences: ${created.length} created`)
}
