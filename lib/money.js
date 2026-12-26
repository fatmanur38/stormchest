// Amounts are whole numbers of the token's smallest unit, seven decimals, as in the contracts. Nothing here rounds.
export const ONE = 10000000n;

/** 12345678n is written "1.2345678". */
export function units(amount) {
  const n = BigInt(amount);
  const size = n < 0n ? -n : n;
  const rest = String(size % ONE).padStart(7, '0').replace(/0+$/, '');
  return `${n < 0n ? '-' : ''}${(size / ONE).toLocaleString('en')}${rest && `.${rest}`}`;
}

/** How far a chest's money goes, for one payment to each home. */
export function reachOf({ amount, daily_limit }, holds, homes) {
  const [price, all] = [BigInt(amount), BigInt(homes)];
  const now = BigInt(holds) / price;
  const missing = price * all - BigInt(holds);
  return { now, day: BigInt(daily_limit) / price, without: all > now ? all - now : 0n, missing: missing > 0n ? missing : 0n };
}
