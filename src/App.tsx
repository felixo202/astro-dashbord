import { useMemo, useState } from 'react'
import { classifyTwilightPhase, computeAllSnapshots, computeNightData, computeSunDistanceAu, TWILIGHT_PHASE_LABEL } from './lib/astronomy'
import { computeMoonData } from './lib/moon'
import { useLocation } from './lib/useLocation'
import { useNightVision } from './lib/useNightVision'
import { useObservationDate } from './lib/useObservationDate'
import { formatDateLong } from './lib/format'
import { DistanceStrip } from './components/DistanceStrip'
import { PlanetTable } from './components/PlanetTable'
import { LocationPanel } from './components/LocationPanel'
import { NightTimeline } from './components/NightTimeline'
import { WeatherStrip } from './components/WeatherStrip'
import { NightVisionToggle } from './components/NightVisionToggle'
import { DateNavigator } from './components/DateNavigator'
import { MoonCard } from './components/MoonCard'
import { PlanetInfoModal } from './components/PlanetInfoModal'

function App() {
  const { date, liveNow, isLive, shiftDays, goToNow, setCalendarDate } = useObservationDate()
  const { location, source, geoStatus, geoError, setLocation, requestGeolocation } = useLocation()
  const nightVision = useNightVision()
  const [selectedPlanetId, setSelectedPlanetId] = useState<string | null>(null)

  const snapshots = useMemo(() => computeAllSnapshots(date), [date])
  const sunAu = useMemo(() => computeSunDistanceAu(date), [date])
  const nightData = useMemo(() => computeNightData(location, date), [location, date])
  const twilightPhase = useMemo(() => classifyTwilightPhase(date, nightData.twilight), [date, nightData])
  const moonData = useMemo(() => computeMoonData(location, nightData.twilight, date), [location, nightData.twilight, date])

  const selectedPlanetData = selectedPlanetId
    ? nightData.planets.find((p) => p.snapshot.planet.id === selectedPlanetId) ?? null
    : null

  return (
    <div className={`min-h-screen bg-void text-starlight font-body ${nightVision.active ? 'nv-active' : ''}`}>
      <header className="sticky top-0 z-40 bg-void/90 backdrop-blur border-b border-hairline">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 flex flex-col md:flex-row md:items-start justify-between gap-3 md:gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-xl md:text-3xl text-starlight leading-tight">Planeten-Dashboard</h1>
              <p className="text-xs text-dusk mt-0.5">
                {formatDateLong(date)} · <span className="text-cyan">{TWILIGHT_PHASE_LABEL[twilightPhase]}</span>
                {!isLive && <span className="text-amber"> · Zeitreise</span>}
              </p>
            </div>
            <div className="md:hidden shrink-0">
              <NightVisionToggle active={nightVision.active} onToggle={nightVision.toggle} />
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-start justify-between md:justify-end gap-3 w-full">
              <div className="hidden md:block">
                <NightVisionToggle active={nightVision.active} onToggle={nightVision.toggle} />
              </div>
              <LocationPanel
                location={location}
                source={source}
                geoStatus={geoStatus}
                geoError={geoError}
                onRequestGeolocation={requestGeolocation}
                onSetLocation={setLocation}
              />
            </div>
            <DateNavigator
              date={date}
              isLive={isLive}
              onShiftDays={shiftDays}
              onGoToNow={goToNow}
              onSetCalendarDate={setCalendarDate}
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 py-10 space-y-16">
        <DistanceStrip snapshots={snapshots} sunAu={sunAu} date={date} isLive={isLive} onSelectPlanet={setSelectedPlanetId} />
        <NightTimeline nightData={nightData} moon={moonData} liveNow={liveNow} isLive={isLive} />
        <MoonCard moon={moonData} />
        <WeatherStrip location={location} twilight={nightData.twilight} referenceDate={date} />
        <PlanetTable snapshots={snapshots} isLive={isLive} onSelectPlanet={setSelectedPlanetId} />
      </main>

      {selectedPlanetData && (
        <PlanetInfoModal data={selectedPlanetData} onClose={() => setSelectedPlanetId(null)} />
      )}
    </div>
  )
}

export default App
