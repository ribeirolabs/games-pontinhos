import { createRoomObject, worker } from '@ribeirolabs/multiplayer/server'
import { room } from '../src/online/room.ts'

export default worker

export class Room extends createRoomObject(room) {}
