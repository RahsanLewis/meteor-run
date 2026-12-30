import type { Room } from '../data/rooms';

/** A room placed in the world for this run. */
export interface PlacedRoom {
  room: Room;
  startX: number;
  endX: number;
}

/** Returns a shuffled copy. `random` returns 0 to 1, like Math.random. */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Lines rooms up end to end, so each exit leads straight into the next room. */
export function placeRooms(rooms: readonly Room[]): PlacedRoom[] {
  let x = 0;
  return rooms.map((room) => {
    const placed = { room, startX: x, endX: x + room.width };
    x = placed.endX;
    return placed;
  });
}
