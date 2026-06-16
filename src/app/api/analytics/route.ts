import { NextRequest, NextResponse } from 'next/server'
import { MOCK_LINKS, MOCK_EVENTS, getMockDailyTrend } from '@/lib/mock-data'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const range = searchParams.get('range') || '30'
  const campaign = searchParams.get('campaign') || 'all'
  const route = searchParams.get('route') || 'all'

  let links = [...MOCK_LINKS]

  if (campaign !== 'all') {
    links = links.filter(l => l.campaignName === campaign)
  }
  if (route !== 'all') {
    links = links.filter(l => l.routeType === route)
  }

  const totalClicks = links.reduce((s, l) => s + l.routeClicks, 0)
  const totalIntents = links.reduce((s, l) => s + l.paymentIntents, 0)
  const avgCvr = totalClicks > 0 ? totalIntents / totalClicks : 0

  // Route ranking
  const routeStats: Record<string, { clicks: number; intents: number }> = {
    landing: { clicks: 0, intents: 0 },
    place: { clicks: 0, intents: 0 },
    chatbot: { clicks: 0, intents: 0 },
  }
  links.forEach(l => {
    routeStats[l.routeType].clicks += l.routeClicks
    routeStats[l.routeType].intents += l.paymentIntents
  })

  const routeRanking = Object.entries(routeStats).map(([route, stats]) => ({
    route,
    clicks: stats.clicks,
    intents: stats.intents,
    cvr: stats.clicks > 0 ? stats.intents / stats.clicks : 0,
  })).sort((a, b) => b.cvr - a.cvr)

  // Performance table
  const tableData = links.map(l => ({
    id: l.id,
    campaign: l.campaignName,
    adName: l.adName,
    route: l.routeType,
    clicks: l.routeClicks,
    intents: l.paymentIntents,
    cvr: l.cvr,
  }))

  // Trend data
  const trend = getMockDailyTrend(parseInt(range))

  // Events log
  const events = MOCK_EVENTS
    .filter(e => campaign === 'all' || e.campaignName === campaign)
    .filter(e => route === 'all' || e.routeType === route)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 50)

  // Unique campaigns for filter
  const campaigns = [...new Set(MOCK_LINKS.map(l => l.campaignName))]

  return NextResponse.json({
    kpis: { totalClicks, totalIntents, avgCvr },
    routeRanking,
    tableData,
    trend,
    events,
    campaigns,
  })
}
