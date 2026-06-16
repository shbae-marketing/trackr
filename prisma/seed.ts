import { PrismaClient } from '@prisma/client'
import { nanoid } from 'nanoid'

const prisma = new PrismaClient()

function randomDate(daysAgo: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - Math.floor(Math.random() * daysAgo))
  d.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60))
  return d
}

async function main() {
  const campaigns = [
    { name: 'Summer Body 2024' },
    { name: 'New Year Reset' },
    { name: 'Spring Fitness' },
  ]
  const adNames = ['Video_Testimonial_01', 'Static_Benefit_02', 'Carousel_Pricing_03']
  const routes = ['landing', 'place', 'chatbot'] as const
  const destinations = {
    landing: 'https://www.ghfitness.kr/sysr',
    place: 'https://map.naver.com/p/entry/place/2043750216',
    chatbot: 'https://goodhabit.fit/chat',
  }
  const paymentUrl = 'https://gh.todayhabit.co.kr/experience?modal=false&productId=0&studioId=162'

  for (const camp of campaigns) {
    const id = camp.name.toLowerCase().replace(/\s/g, '-')
    const campaign = await prisma.campaign.upsert({
      where: { id },
      update: {},
      create: { id, name: camp.name },
    })
    for (const adName of adNames) {
      for (const routeType of routes) {
        const link = await prisma.link.create({
          data: {
            campaignId: campaign.id,
            adName,
            routeType,
            destinationUrl: destinations[routeType],
            paymentUrl,
            routeCode: nanoid(8),
            paymentCode: nanoid(8),
          },
        })
        const routeClicks = Math.floor(Math.random() * 270) + 30
        for (let i = 0; i < routeClicks; i++) {
          await prisma.event.create({ data: { linkId: link.id, eventType: 'route_click', timestamp: randomDate(30) } })
        }
        const intents = Math.floor(routeClicks * (0.05 + Math.random() * 0.25))
        for (let i = 0; i < intents; i++) {
          await prisma.event.create({ data: { linkId: link.id, eventType: 'payment_intent', timestamp: randomDate(30) } })
        }
      }
    }
  }
  console.log('Seed complete')
}

main().catch(console.error).finally(() => prisma.$disconnect())
