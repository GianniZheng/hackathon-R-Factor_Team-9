import { useRef, useState, type FormEvent } from "react";
import { getEventsForDate, sendChatMessage, type Evento } from "./api";
import "./App.css";

type Message = {
  author: "assistant" | "user";
  text: string;
};

const weekdays = ["L", "M", "M", "G", "V", "S", "D"];
const monthNames = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];
function formatApiDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Si è verificato un errore imprevisto.";
}

function App() {
  const [today] = useState(() => new Date());
  const [month, setMonth] = useState(() => {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(today);
  const [draft, setDraft] = useState("");
  const [chatError, setChatError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [events, setEvents] = useState<Evento[]>([]);
  const [eventsError, setEventsError] = useState("");
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [hasLoadedEvents, setHasLoadedEvents] = useState(false);
  const [isSimulatedEvents, setIsSimulatedEvents] = useState(false);
  const calendarRequestId = useRef(0);
  const [messages, setMessages] = useState<Message[]>([
    {
      author: "assistant",
      text: "Ciao! Come posso aiutarti a organizzare la tua giornata?",
    },
    { author: "user", text: "Vorrei pianificare i miei impegni." },
    { author: "assistant", text: "Certo, scegli un giorno nel calendario." },
  ]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const startOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const cellCount = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const calendarDays = Array.from({ length: cellCount }, (_, index) => {
    const day = index - startOffset + 1;
    const date = new Date(year, monthIndex, day);
    return { date, inMonth: date.getMonth() === monthIndex };
  });

  const changeMonth = (amount: number) => {
    const nextMonth = new Date(year, monthIndex + amount, 1);
    calendarRequestId.current += 1;
    setMonth(nextMonth);
    setEvents([]);
    setEventsError("");
    setIsLoadingEvents(false);
    setHasLoadedEvents(false);
    setIsSimulatedEvents(false);
    setSelectedDate(
      new Date(
        nextMonth.getFullYear(),
        nextMonth.getMonth(),
        Math.min(
          selectedDate.getDate(),
          new Date(
            nextMonth.getFullYear(),
            nextMonth.getMonth() + 1,
            0,
          ).getDate(),
        ),
      ),
    );
  };

  const sendMessage = async (text: string) => {
    const content = text.trim();
    if (!content || isSending) return;

    setChatError("");
    setIsSending(true);
    try {
      await sendChatMessage({
        idMessage: crypto.randomUUID(),
        message: content,
      });
      setMessages((current) => [...current, { author: "user", text: content }]);
      setDraft("");
    } catch (error) {
      setChatError(getErrorMessage(error));
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(draft);
  };

  const selectDate = async (date: Date) => {
    setSelectedDate(date);
    if (date.getMonth() !== monthIndex || date.getFullYear() !== year) {
      setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
    }

    const requestId = ++calendarRequestId.current;
    setEvents([]);
    setEventsError("");
    setIsLoadingEvents(true);
    setHasLoadedEvents(false);
    setIsSimulatedEvents(false);
    try {
      const result = await getEventsForDate({
        data: formatApiDate(date),
      });
      if (requestId === calendarRequestId.current) {
        setEvents(result.events);
        setIsSimulatedEvents(result.simulated);
        setHasLoadedEvents(true);
      }
    } catch (error) {
      if (requestId === calendarRequestId.current)
        setEventsError(getErrorMessage(error));
    } finally {
      if (requestId === calendarRequestId.current) setIsLoadingEvents(false);
    }
  };

  const selectedLabel = new Intl.DateTimeFormat("it-IT", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(selectedDate);

  return (
    <main className="workspace">
      <section className="chat-section" aria-labelledby="chat-label">
        <p className="section-label" id="chat-label">
          Chat di assistenza
        </p>
        <div className="chat-card">
          <header className="chat-header">
            <div>
              <h2>La tua chat</h2>
              <p>Parliamone qui</p>
            </div>
            <button
              className="collapse-button"
              aria-label="Comprimi chat"
              type="button"
            >
              −
            </button>
          </header>

          <div className="chat-content">
            <p className="today-label">OGGI</p>
            <div className="message-list" aria-live="polite">
              {messages.map((message, index) => (
                <p
                  className={`message ${message.author}`}
                  key={`${index}-${message.text}`}
                >
                  {message.text}
                </p>
              ))}
            </div>
          </div>

          <form className="composer" onSubmit={handleSubmit}>
            <div className="composer-field">
              <input
                aria-label="Scrivi un messaggio"
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Scrivi un messaggio..."
                value={draft}
              />
              <button
                className="send-button"
                aria-label="Invia messaggio"
                disabled={isSending}
                type="submit"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 19V5m-7 7 7-7 7 7" />
                </svg>
              </button>
            </div>
            <p className="send-hint">Invio per inviare</p>
          </form>
          {chatError && (
            <p className="api-error chat-error" role="alert">
              {chatError}
            </p>
          )}
        </div>
      </section>

      <section className="calendar-section" aria-labelledby="calendar-label">
        <p className="section-label" id="calendar-label">
          Titolo e calendario
        </p>
        <header className="brand-header">
          <div className="brand-mark" aria-label="The WHO">
            <span>The</span>
            <span>WHO</span>
          </div>
          <div>
            <h1>The WHO Replies</h1>
            <p>Uno spazio per organizzare le tue giornate.</p>
          </div>
        </header>

        <div className="calendar-card">
          <div className="calendar-top">
            <h2>
              {monthNames[monthIndex]} {year}
            </h2>
            <div className="month-controls">
              <button
                type="button"
                aria-label="Mese precedente"
                onClick={() => changeMonth(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Mese successivo"
                onClick={() => changeMonth(1)}
              >
                ›
              </button>
            </div>
          </div>

          <div
            className="calendar-grid"
            role="grid"
            aria-label={`${monthNames[monthIndex]} ${year}`}
          >
            {weekdays.map((weekday, index) => (
              <span
                className="weekday"
                key={`${weekday}-${index}`}
                role="columnheader"
              >
                {weekday}
              </span>
            ))}
            {calendarDays.map(({ date, inMonth }) => {
              const isSelected =
                date.toDateString() === selectedDate.toDateString();
              const isToday = date.toDateString() === today.toDateString();
              const dateEvents = events.filter(
                (event) => event.data.slice(0, 10) === formatApiDate(date),
              );
              const hasEvent = dateEvents.length > 0;
              return (
                <button
                  aria-label={new Intl.DateTimeFormat("it-IT", {
                    dateStyle: "full",
                  }).format(date)}
                  aria-selected={isSelected}
                  className={`day${isSelected ? " selected" : ""}${isToday ? " today" : ""}${inMonth ? "" : " outside"}`}
                  key={date.toISOString()}
                  onClick={() => void selectDate(date)}
                  role="gridcell"
                  type="button"
                >
                  {date.getDate()}
                  {hasEvent && (
                    <span className="event-dots" aria-hidden="true">
                      {dateEvents.map((event, index) => (
                        <span
                          className={`event-dot priority-${event.priorita.toLowerCase()}`}
                          key={`${event.priorita}-${index}`}
                        />
                      ))}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="day-summary">
            <div>
              <h3>
                {selectedLabel.charAt(0).toUpperCase() + selectedLabel.slice(1)}
              </h3>
              {isLoadingEvents ? (
                <p>Caricamento impegni...</p>
              ) : eventsError ? (
                <p className="api-error" role="alert">
                  {eventsError}
                </p>
              ) : events.length > 0 ? (
                <>
                  {isSimulatedEvents && (
                    <p className="simulated-badge">Risposta simulata</p>
                  )}
                  <ul className="event-list">
                    {events.map((event, index) => (
                      <li
                        className={`event-item priority-${event.priorita.toLowerCase()}`}
                        key={`${event.data}-${index}`}
                      >
                        <span className="event-priority">{event.titolo}</span>
                        <span>
                          {event.data} · Priorità {event.priorita}
                        </span>
                        <span>{event.briefing}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : hasLoadedEvents ? (
                <p>Nessun impegno in programma</p>
              ) : (
                <p>Seleziona un giorno per vedere gli impegni</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
