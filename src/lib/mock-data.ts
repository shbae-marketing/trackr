import { nanoid } from 'nanoid'

export type RouteType = 'landing' | 'place' | 'chatbot'
export type EventType = 'route_click' | 'payment_intent'

export interface MockLink {
  id: string
  campaignId: string
  campaignName: string
  adName: string
  routeType: RouteType
  destinationUrl: string
  paymentUrl: string
  routeCode: string
  paymentCode: string
  routeClicks: number
  paymentIntents: number
  cvr: number
  createdAt: string
}

export interface MockEvent {
  id: string
  linkId: string
  campaignName: string
  adName: string
  routeType: RouteType
  eventType: EventType
  timestamp: string
}

function rd(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - Math.floor(Math.random() * days))
  d.setHours(Math.floor(Math.random() * 24), Math.floor(Math.random() * 60))
  return d.toISOString()
}

const campaigns = [
  { id: 'summer-body-2024', name: 'Summer Body 2024' },
  { id: 'new-year-reset', name: 'New Year Reset' },
  { id: 'spring-fitness', name: 'Spring Fitness' },
]

const adNames = [
  'Video_Testimonial_01', 'Static_Benefit_02', 'Carousel_Pricing_03',
  'Video_Before_After_04', 'Story_CTA_05', 'Reel_Transformation_06'
]

const routeTypes: RouteType[] = ['landing', 'place', 'chatbot']
const destinations: Record<RouteType, string> = {
  landing: 'https://www.ghfitness.kr/sysr',
  place: 'https://map.naver.com/p/entry/place/2043750216',
  chatbot: 'https://goodhabit.fit/chat',
}
const paymentUrl = 'https://gh.todayhabit.co.kr/experience?modal=false&productId=0&studioId=162'

let seedIdx = 0
function pseudoRand(): number {
  seedIdx++
  return ((Math.sin(seedIdx) + 1) / 2)
}

export const MOCK_LINKS: MockLink[] = campaigns.flatMap(camp =>
  adNames.flatMap(adName =>
    routeTypes.map(routeType => {
      const routeClicks = Math.floor(pseudoRand() * 270) + 30
      const cvr = 0.05 + pseudoRand() * 0.25
      const paymentIntents = Math.floor(routeClicks * cvr)
      return {
        id: `${camp.id}-${adName}-${routeType}`,
        campaignId: camp.id,
        campaignName: camp.name,
        adName,
        routeType,
        destinationUrl: destinations[routeType],
        paymentUrl,
        routeCode: `${camp.id.slice(0,4)}${adName.slice(-2)}${routeType.slice(0,2)}`,
        paymentCode: `p${camp.id.slice(0,3)}${adName.slice(-2)}${routeType.slice(0,2)}`,
        routeClicks,
        paymentIntents,
        cvr: paymentIntents / routeClicks,
        createdAt: rd(30),
      }
    })
  )
)

export const MOCK_EVENTS: MockEvent[] = MOCK_LINKS.flatMap(link => {
  const rClicks = Array.from({ length: Math.min(Math.floor(link.routeClicks / 8), 15) }, (_, i) => ({
    id: `ev-r-${link.id}-${i}`,
    linkId: link.id,
    campaignName: link.campaignName,
    adName: link.adName,
    routeType: link.routeType,
    eventType: 'route_click' as EventType,
    timestamp: rd(30),
  }))
  const pClicks = Array.from({ length: Math.min(Math.floor(link.paymentIntents / 5), 5) }, (_, i) => ({
    id: `ev-p-${link.id}-${i}`,
    linkId: link.id,
    campaignName: link.campaignName,
    adName: link.adName,
    routeType: link.routeType,
    eventType: 'payment_intent' as EventType,
    timestamp: rd(30),
  }))
  return [...rClicks, ...pClicks]
})

export function getMockDailyTrend(days: number) {
  return Array.from({ length: days }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (days - 1 - i))
    const clicks = Math.floor(pseudoRand() * 300) + 50
    const intents = Math.floor(clicks * (0.08 + pseudoRand() * 0.18))
    return {
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      clicks,
      intents,
      cvr: parseFloat(((intents / clicks) * 100).toFixed(1)),
    }
  })
}
