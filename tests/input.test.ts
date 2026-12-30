import { expect, it } from 'vitest';
import { KeyboardControls, PLAYER_ONE_KEYS } from '../src/core/input';

it('reports each press once and keeps held keys held', () => {
  const controls = new KeyboardControls(PLAYER_ONE_KEYS);
  controls.keyDown('Space');
  controls.keyDown('KeyD');
  expect(controls.read()).toMatchObject({ move: 1, jumpPressed: true, jumpHeld: true });
  controls.keyDown('Space'); // Browsers repeat keydown while a key is held.
  expect(controls.read()).toMatchObject({ move: 1, jumpPressed: false, jumpHeld: true });
});

it('keeps every purchase when number keys land in the same frame', () => {
  const controls = new KeyboardControls(PLAYER_ONE_KEYS);
  controls.keyDown('Digit2');
  controls.keyDown('Digit3');
  expect(controls.read().buySlots).toEqual([1, 2]);
  expect(controls.read().buySlots).toEqual([]);
});
