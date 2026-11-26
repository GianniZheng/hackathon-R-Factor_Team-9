export type ChatMessageRequest = {
  idMessage: string
  message: string
}

export type CalendarRequest = {
  data: string
}

export type Evento = {
  priorita: 'V' | 'G' | 'R'
  data: string
  titolo: string
  briefing: string
}

export type EventsResult = {
  events: Evento[]
  simulated: boolean
}

function getEndpoint(endpoint: string | undefined, variable: string): string {
  if (!endpoint) {
    throw new Error(`Endpoint non configurato: imposta ${variable}.`)
  }
  return endpoint
}

async function post(endpoint: string, payload: object): Promise<Response> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error(`Richiesta non riuscita (${response.status}).`)
  }

  return response
}

export async function sendChatMessage(payload: ChatMessageRequest): Promise<void> {
  const endpoint = getEndpoint(import.meta.env.VITE_CHAT_API_URL, 'VITE_CHAT_API_URL')
  await post(endpoint, payload)
}

function isEvento(value: unknown): value is Evento {
  if (typeof value !== 'object' || value === null) return false
  const evento = value as Record<string, unknown>
  return (
    (evento.priorita === 'V' || evento.priorita === 'G' || evento.priorita === 'R') &&
    typeof evento.data === 'string' &&
    typeof evento.titolo === 'string' &&
    typeof evento.briefing === 'string'
  )
}

function getMockEvents(data: string): Evento[] {
  return [
    {
      priorita: 'V',
      data,
      titolo: 'Attività personali',
      briefing: 'Rivedere la lista delle attività',
    },
    {
      priorita: 'G',
      data,
      titolo: 'Preparazione riunione',
      briefing: 'Preparare i materiali per la riunione',
    },
    {
      priorita: 'R',
      data,
      titolo: 'Scadenza progetto',
      briefing: 'Inviare il progetto entro fine giornata',
    },
  ]
}

export async function getEventsForDate(payload: CalendarRequest): Promise<EventsResult> {
  const configuredEndpoint = import.meta.env.VITE_CALENDAR_API_URL
  if (!configuredEndpoint) {
    return { events: getMockEvents(payload.data), simulated: true }
  }

  const endpoint = getEndpoint(configuredEndpoint, 'VITE_CALENDAR_API_URL')
  const response = await post(endpoint, payload)
  let result: unknown

  try {
    result = await response.json()
  } catch {
    throw new Error('La risposta del calendario non contiene JSON valido.')
  }

  if (!Array.isArray(result) || !result.every(isEvento)) {
    throw new Error('La risposta del calendario deve essere un array di eventi valido.')
  }

  return { events: result, simulated: false }
}
