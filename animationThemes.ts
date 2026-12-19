import type {Season} from './seasons/engine';

export const animationThemes = {
  random: 'Случайно',
  summer: 'Лето',
  autumn: 'Осень',
  winter: 'Зима',
  spring: 'Весна',
  hunt: 'Ночная охота',
  office: 'Офис',
  plaza: 'Городская площадь',
  station: 'Космическая станция',
  universe: 'Пиксельная вселенная',
} satisfies Record<Season | 'random', string>;

export type AnimationTheme = keyof typeof animationThemes;
export function validTheme(value:unknown):AnimationTheme {
  return typeof value==='string' && Object.hasOwn(animationThemes,value)
    ? value as AnimationTheme : 'random';
}

const themes = Object.keys(animationThemes).filter((key): key is Season => key !== 'random');
export function rotation() {
  let bag: Season[] = [];
  let previous: Season | undefined;
  return (): Season => {
    if (!bag.length) {
      bag = [...themes];
      for (let i=bag.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if (bag[0]===previous) {
        const j=1+Math.floor(Math.random()*(bag.length-1));
        [bag[0],bag[j]]=[bag[j],bag[0]];
      }
    }
    previous=bag.shift()!;
    return previous;
  };
}
