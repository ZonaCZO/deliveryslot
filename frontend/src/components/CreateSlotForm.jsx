import { useState } from 'react'

const warsawFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Warsaw',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
})

function toWarsawTimestamp(date, time) {
  const localTime = `${date}T${time}`
  const base = Date.parse(`${localTime}:00Z`)
  const matches = []

  if (!Number.isFinite(base)) return null

  for (let offset = -180; offset <= 180; offset += 30) {
    const candidate = new Date(base + offset * 60000)

    const parts = Object.fromEntries(
      warsawFormatter
        .formatToParts(candidate)
        .map(part => [part.type, part.value])
    )

    const formatted =
      `${parts.year}-${parts.month}-${parts.day}` +
      `T${parts.hour}:${parts.minute}`

    if (formatted === localTime) {
      matches.push(candidate)
    }
  }

  return matches.length === 1 ? matches[0] : null
}

function formatTimestamp(date) {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z')
}

function CreateSlotForm({ deliveryDate, busy, onCreate }) {
  const [startTime, setStartTime] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const start = toWarsawTimestamp(deliveryDate, startTime)

    if (!start) {
      setError('Please select a valid and unambiguous date and time.')
      return
    }

    if (start.getTime() <= Date.now()) {
      setError('The slot must be in the future.')
      return
    }

    const end = new Date(start.getTime() + 3600000)

    onCreate({
      startTime: formatTimestamp(start),
      endTime: formatTimestamp(end)
    })
  }

  return (
    <section className="create-slot-card">
      <h2>Create delivery slot</h2>

      <p>Selected date: {deliveryDate}</p>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="slot-start-time">
          Start time
        </label>

        <input
          id="slot-start-time"
          type="time"
          value={startTime}
          onChange={event => {
            setStartTime(event.target.value)
            setError('')
          }}
          disabled={busy}
          required
        />

        <div className="slot-information">
          <span>Duration: 60 minutes</span>
          <span>Capacity: 1 truck</span>
          <span>Time zone: Europe/Warsaw</span>
        </div>

        <button type="submit" disabled={busy}>
          {busy ? 'Please wait…' : 'Create slot'}
        </button>
      </form>
    </section>
  )
}

export default CreateSlotForm