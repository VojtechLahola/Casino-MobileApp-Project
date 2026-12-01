import { GamesService } from './games.service';

describe('GamesService', () => {
  const games = new GamesService();

  it('hod mincí vrací Pannu nebo Orla', () => {
    for (let i = 0; i < 50; i++) {
      expect(['Panna', 'Orel']).toContain(games.flipCoin());
    }
  });

  it('kostka padá v rozsahu 1–100', () => {
    for (let i = 0; i < 200; i++) {
      const roll = games.rollDice();
      expect(roll).toBeGreaterThanOrEqual(1);
      expect(roll).toBeLessThanOrEqual(100);
    }
  });

  it('kostky: výhra pod cílem a nad cílem', () => {
    expect(games.isDiceWin(30, 50, true)).toBe(true);
    expect(games.isDiceWin(70, 50, true)).toBe(false);
    expect(games.isDiceWin(70, 50, false)).toBe(true);
  });

  it('kostky: násobitel pro cíl 50 pod je 0.99 / 0.49', () => {
    expect(games.diceMultiplier(50, true)).toBeCloseTo(2.0204, 4);
  });

  it('miny: rozmístí správný počet různých min', () => {
    const mines = games.placeMines(5);
    expect(mines.length).toBe(5);
    expect(new Set(mines).size).toBe(5);
  });

  it('miny: násobitel roste s počtem odkrytých políček', () => {
    expect(games.minesMultiplier(3, 0)).toBeCloseTo(0.99, 4);
    expect(games.minesMultiplier(3, 1)).toBeCloseTo(1.125, 4); // 25/22 * 0.99
    expect(games.minesMultiplier(3, 2)).toBeGreaterThan(games.minesMultiplier(3, 1));
  });

  it('kolo: index je vždy platné políčko', () => {
    for (let i = 0; i < 50; i++) {
      const index = games.spinWheel();
      expect(games.wheelSegments[index]).toBeDefined();
    }
  });
});
