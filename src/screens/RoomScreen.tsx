import { QrCode, useRoom } from '@ribeirolabs/multiplayer/react'
import { useEffect, useMemo, useState } from 'react'
import { BackButton } from '../components/BackButton.tsx'
import { CornerDots } from '../components/CornerDots.tsx'
import { Initial } from '../components/Initial.tsx'
import { PageColor } from '../components/PageColor.tsx'
import { otherPlayer, readBoard, type PlayerIndex } from '../game/engine.ts'
import { COLORS, INITIAL_PLAYERS, type Player, type Players } from '../game/players.ts'
import { packDrawing, unpackDrawing } from '../online/drawingImage.ts'
import { invite, type InviteResult } from '../online/invite.ts'
import { roomLink, SERVER } from '../online/link.ts'
import { problemText } from '../online/problems.ts'
import { room as rules, type Person, type RoomAction, type RoomState } from '../online/room.ts'
import { playSound } from '../sound.ts'
import { colorVars } from '../style.ts'
import { GameScreen } from './GameScreen.tsx'
import { PodiumScreen } from './PodiumScreen.tsx'

interface RoomScreenProps {
  code: string
  me: Player
  onExit: () => void
  /** The room can't be entered, or is over. */
  onProblem: (text: string) => void
}

export function RoomScreen({ code, me, onExit, onProblem }: RoomScreenProps) {
  const { link, room, view, problem, send, leave, retry } = useRoom<RoomState, RoomAction>({
    server: SERVER,
    code,
    // Players know each other by their drawings, but the library wants a name.
    name: 'Jogador',
    gameVersion: rules.version,
  })
  const myIndex = view?.people.findIndex((person) => person.id === room?.you) ?? -1
  const myself = view?.people[myIndex]
  const players = usePlayers(view?.people)

  // Also after a place was lost in the lobby and this device came back as someone new.
  const mustIntroduce = link === 'open' && view?.phase === 'lobby' && myself?.drawing === ''
  useEffect(() => {
    if (!mustIntroduce) return
    let cancelled = false
    packDrawing(me.drawing).then(
      (drawing) => {
        if (!cancelled) send({ type: 'enter', drawing, color: me.color.name })
      },
      () => {
        if (!cancelled) onProblem(problemText('drawing'))
      },
    )
    return () => {
      cancelled = true
    }
  }, [mustIntroduce, me, send, onProblem])

  const reason = typeof problem === 'string' ? problem : problem?.refused
  const closedBy = link === 'closed' && reason !== 'elsewhere' ? reason : undefined
  useEffect(() => {
    if (closedBy) onProblem(problemText(closedBy))
  }, [closedBy, onProblem])

  const over = view?.phase === 'over'
  useEffect(() => {
    if (over) playSound('end')
  }, [over])

  const exit = () => {
    leave()
    onExit()
  }

  if (link === 'closed' && reason === 'elsewhere') {
    return (
      <main className="screen message">
        <PageColor color="#ffffff" />
        <p>{problemText(reason)}</p>
        <button type="button" className="button button-primary" onClick={retry}>
          Jogar aqui
        </button>
        <BackButton onClick={onExit} />
      </main>
    )
  }

  if (!view || myIndex < 0 || view.phase === 'lobby') {
    return <Lobby code={code} me={me} lost={link === 'lost'} onExit={exit} />
  }

  const meIndex = myIndex as PlayerIndex
  const other = view.people[otherPlayer(meIndex)]
  const online = link === 'open'
  const otherHere = !other?.away && (room?.seats.find((seat) => seat.id === other?.id)?.connected ?? false)

  if (over) {
    return (
      <PodiumScreen
        players={players}
        scores={readBoard(view.game.moves).scores}
        leaveLabel="Sair"
        onLeave={exit}
        onPlayAgain={otherHere && online ? () => send({ type: 'again' }) : undefined}
      />
    )
  }

  return (
    <GameScreen
      game={view.game}
      players={players}
      me={meIndex}
      // Without a signal, this device can't tell who else is there.
      away={online && !otherHere ? otherPlayer(meIndex) : undefined}
      paused={!online || !otherHere}
      notice={online ? undefined : 'Sem conexão. Tentando de novo…'}
      onRoll={() => send({ type: 'roll' })}
      onDraw={(edge) => send({ type: 'draw', edge })}
      onExit={exit}
    />
  )
}

/** The room's people as the game draws them. Drawings are unpacked only when they change. */
function usePlayers(people: readonly Person[] | undefined): Players {
  const first = usePlayer(people?.[0], INITIAL_PLAYERS[0])
  const second = usePlayer(people?.[1], INITIAL_PLAYERS[1])
  return [first, second]
}

function usePlayer(person: Person | undefined, fallback: Player): Player {
  const { drawing = '', color } = person ?? {}
  return useMemo(
    () => ({
      drawing: unpackDrawing(drawing),
      color: COLORS.find((option) => option.name === color) ?? fallback.color,
    }),
    [drawing, color, fallback],
  )
}

const COPIED_MS = 2500

interface LobbyProps {
  code: string
  me: Player
  lost: boolean
  onExit: () => void
}

/** Waiting for the other player. The match starts by itself when they arrive. */
function Lobby({ code, me, lost, onExit }: LobbyProps) {
  const [result, setResult] = useState<InviteResult>()
  const url = roomLink(code)

  // Back to "Convidar" after a while, so that copying again shows again.
  useEffect(() => {
    if (result !== 'copied') return
    const timer = setTimeout(() => setResult(undefined), COPIED_MS)
    return () => clearTimeout(timer)
  }, [result])

  return (
    <main className="screen lobby" style={colorVars(me.color)}>
      <PageColor color={me.color.tint} />
      <div className="lobby-room">
        <div className="lobby-players">
          <div className="initial-box">
            <Initial drawing={me.drawing} />
            <CornerDots />
          </div>
          <div className="initial-box is-empty" aria-hidden="true">
            <span>?</span>
            <CornerDots />
          </div>
        </div>
        <p className="lobby-status" role="status">
          {lost ? 'Sem conexão. Tentando de novo…' : 'Esperando o outro jogador…'}
        </p>
        <div className="lobby-code" role="img" aria-label={`Código da sala: ${[...code].join(' ')}`}>
          {[...code].map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </div>
        <button type="button" className="button button-primary" onClick={async () => setResult(await invite(url))}>
          {result === 'copied' ? 'Link copiado!' : 'Convidar'}
        </button>
        {result === 'failed' && (
          <p className="lobby-link" role="status">
            Copie o link: <span>{url}</span>
          </p>
        )}
      </div>
      <QrCode className="qr-code" text={url} aria-label="QR Code para entrar na sala" />
      <BackButton onClick={onExit} />
    </main>
  )
}
