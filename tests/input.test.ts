import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Input } from '../src/engine/input';
import type { Screen } from '../src/engine/screen';

// 브라우저 없이 Input을 만들기 위한 최소 흉내: 이벤트 등록은 받아만 두고, 게임패드 목록은 시험이 바꾼다.
type FakePad = { connected: boolean; buttons: { pressed: boolean; value: number }[]; axes: number[] };
let pads: (FakePad | null)[] = [];
const pad = (): FakePad => ({ connected: true, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] });
const fakeScreen = { canvas: { addEventListener: () => {} }, toVirtual: () => ({ x: 0, y: 0 }) } as unknown as Screen;

beforeEach(() => {
  pads = [null, null, null, null];
  vi.stubGlobal('window', { addEventListener: () => {} });
  vi.stubGlobal('navigator', { getGamepads: () => pads });
});
afterEach(() => vi.unstubAllGlobals());

describe('게임패드 연결 끊김', () => {
  it('연결돼 있던 패드가 빠진 프레임에만 lostPads에 번호가 실린다', () => {
    const input = new Input(fakeScreen);
    pads[1] = pad();
    input.poll(1 / 60);
    expect(input.padConnected(1)).toBe(true);
    expect(input.lostPads).toEqual([]);

    pads[1] = null;
    input.poll(1 / 60);
    expect(input.padConnected(1)).toBe(false);
    expect(input.lostPads).toEqual([1]);

    input.poll(1 / 60);
    expect(input.lostPads).toEqual([]);
  });

  it('처음부터 없던 패드나 connected=false로만 남은 패드도 한 번만 알린다', () => {
    const input = new Input(fakeScreen);
    input.poll(1 / 60);
    expect(input.lostPads).toEqual([]);
    pads[2] = pad();
    input.poll(1 / 60);
    pads[2] = { ...pad(), connected: false };
    input.poll(1 / 60);
    expect(input.lostPads).toEqual([2]);
    input.poll(1 / 60);
    expect(input.lostPads).toEqual([]);
  });
});
