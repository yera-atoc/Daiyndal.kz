import { NextResponse } from 'next/server'

// Сайттың қазіргі нұсқасы: телефонда ескі бет ашық қалса, өзі жаңаруы үшін (components/pwa/RegisterSW.tsx)
export const dynamic = 'force-dynamic'
export const GET = () => NextResponse.json({ v: process.env.VERCEL_GIT_COMMIT_SHA ?? '' }, { headers: { 'Cache-Control': 'no-store' } })
