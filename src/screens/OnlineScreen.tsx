import { newRoom, savedName } from '@ribeirolabs/multiplayer/client'
import { useEffect, useState } from 'react'
import { BackButton } from '../components/BackButton.tsx'
import { InitialPad } from '../components/InitialPad.tsx'
import { PageColor } from '../components/PageColor.tsx'
import { Swatches } from '../components/Swatches.tsx'
import { loadOnlinePlayer, saveOnlinePlayer } from '../game/storage.ts'
import { putRoomInAddress, roomInAddress, SERVER } from '../online/link.ts'
import { problemText } from '../online/problems.ts'
import { colorVars } from '../style.ts'
import { RoomScreen } from './RoomScreen.tsx'

const CODE_LENGTH = 4

/** Draws this device's player, then enters a room or makes one. */
export function OnlineScreen({ onExit }: { onExit: () => void }) {
  const [me, setMe] = useState(loadOnlinePlayer)
  const [code, setCode] = useState(roomInAddress)
  // A reload in the middle of a match goes straight back to it.
  const [entered, setEntered] = useState(() => me.drawing !== '' && savedName(SERVER, code) !== null)
  const [creating, setCreating] = useState(false)
  const [problem, setProblem] = useState('')
  const [invited] = useState(code !== '')

  useEffect(() => saveOnlinePlayer(me), [me])

  const enter = (room: string) => {
    setProblem('')
    setCode(room)
    putRoomInAddress(room)
    setEntered(true)
  }

  const create = async () => {
    setCreating(true)
    const answer = await newRoom(SERVER)
    setCreating(false)
    if ('error' in answer) setProblem(problemText(answer.error))
    else enter(answer.code)
  }

  const exit = () => {
    putRoomInAddress('')
    onExit()
  }

  if (entered) {
    return (
      <RoomScreen
        code={code}
        me={me}
        onExit={exit}
        onProblem={(text) => {
          setProblem(text)
          putRoomInAddress('')
          setEntered(false)
        }}
      />
    )
  }

  const ready = me.drawing !== '' && !creating
  return (
    <main className="screen online">
      <PageColor color={me.color.tint} />
      <section className="player-setup" style={colorVars(me.color)}>
        <InitialPad
          label="Desenho da sua inicial"
          drawing={me.drawing}
          color={me.color}
          onChange={(drawing) => setMe((current) => ({ ...current, drawing }))}
        />
        <Swatches color={me.color} onPick={(color) => setMe((current) => ({ ...current, color }))} />
      </section>
      <section className="room-door">
        <span className="room-or">Entre com o código da sala</span>
        <form
          className="room-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (ready && code.length === CODE_LENGTH) enter(code)
          }}
        >
          <input
            className="room-input"
            aria-label="Código da sala"
            placeholder="ABCD"
            maxLength={CODE_LENGTH}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
          />
          <button type="submit" className="button button-primary" disabled={!ready || code.length !== CODE_LENGTH}>
            Entrar
          </button>
        </form>
        {!invited && (
          <>
            <span className="room-or">ou</span>
            <button type="button" className="button button-secondary" disabled={!ready} onClick={create}>
              Criar sala
            </button>
          </>
        )}
        <p className="room-problem" role="status">
          {problem || (me.drawing ? '' : 'Desenhe sua inicial para jogar')}
        </p>
      </section>
      <BackButton onClick={exit} />
    </main>
  )
}
