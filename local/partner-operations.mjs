import { setTimeout as wait } from 'node:timers/promises';

const seen = new Set();

function entry(route, input) {
  const {deliveryId,localSessionId} = input;
  if (typeof deliveryId !== 'string' || typeof localSessionId !== 'string') throw new Error('缺少投递或会话编号');
  return { site:route.site,deliveryId,localSessionId };
}

export const operations = {
  async logout(route,input) {
    const value=entry(route,input);
    seen.add(JSON.stringify(value));
    if (route.respondAfterMs) await wait(route.respondAfterMs);
    return {...value,found:true};
  },
  receipt(route,input) {
    const value=entry(route,input);
    return {...value,found:seen.has(JSON.stringify(value))};
  },
};
