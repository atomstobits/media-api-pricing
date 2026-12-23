#!/usr/bin/env node
// Rebuilds pricing.csv, pricing.json, pricing.jsonl and the generated parts of README.md
// from OpenGen's free public API. Needs Node 18 or later, no packages and no account:
//
//   node build.mjs
import { readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://opengen.dev';
const SPREAD_ROWS = 12;
// Same settings, but not the same product, so never in the price gap table. Add to this after
// reading the terms the script prints.
const NOT_COMPARABLE = new Set([
  // Most suppliers sell 480p as a draft to finish at 1080p. Replicate's cannot be finished.
  'kling/kling-4.5-preview 480p',
]);
const COLUMNS = [
  'series_id', 'series_name', 'model_id', 'model_name', 'modality', 'route_id', 'provider_id',
  'provider_name', 'official', 'endpoint_region', 'processing_scope', 'status', 'operations',
  'resolution', 'quality', 'unit', 'price_usd_micros', 'price_usd', 'approximate', 'checked_at',
  'source_url', 'opengen_url', 'rate_operations', 'note',
];
const file = (name) => new URL(name, import.meta.url);

async function get(path, tries = 4) {
  const response = await fetch(SITE + path, { headers: { accept: 'application/json' } });
  if (response.ok) return response.json();
  if (tries > 1 && (response.status === 429 || response.status >= 500)) {
    const seconds = Number(response.headers.get('retry-after')) || 5;
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    return get(path, tries - 1);
  }
  throw new Error(`${path} returned ${response.status}`);
}

/** The price list a route uses for one operation: its own if it has one, else the route's. */
const priceList = (route, operation) =>
  route.operationPricing?.[operation]?.publishedPricing ?? route.publishedPricing;

/** The rates that hold for one operation, at the resolutions that operation supports. */
function ratesFor(route, operation) {
  const resolutions = (route.operationPricing?.[operation]?.resolutions ?? route.resolutions).map(
    (resolution) => resolution.toLowerCase(),
  );
  return (priceList(route, operation)?.outputRates ?? []).filter(
    (rate) =>
      (!rate.operation || rate.operation === operation) &&
      (!rate.resolution || resolutions.includes(rate.resolution.toLowerCase())),
  );
}

/** One row per price. Operations that share a price, its note and its source share a row. */
function routeRows(route, series) {
  const rows = new Map();
  for (const operation of route.operations) {
    const list = priceList(route, operation);
    const source = list?.source ?? route.pricingSource;
    const rates = ratesFor(route, operation);
    // No listed rate: keep the operation, with an empty price and the supplier's terms in words.
    for (const rate of rates.length ? rates : [null]) {
      const micros = rate?.usdMicros ?? null;
      if (micros !== null && !(Number.isSafeInteger(micros) && micros > 0))
        throw new Error(`${route.routeId} has the price ${micros}`);
      const row = {
        series_id: series.id,
        series_name: series.name,
        model_id: route.modelId,
        model_name: route.modelName,
        modality: route.modality,
        route_id: route.routeId,
        provider_id: route.providerId,
        provider_name: route.providerName,
        official: route.official,
        endpoint_region: route.endpointRegion,
        processing_scope: route.processingScope,
        status: route.status,
        operations: route.operations.join('|'),
        resolution: rate?.resolution ?? '',
        quality: rate?.quality ?? null,
        unit: rate?.unit ?? null,
        price_usd_micros: micros,
        price_usd: micros === null ? null : micros / 1e6,
        approximate: rate ? rate.approximate === true : null,
        checked_at: source.checkedAt,
        source_url: source.url,
        opengen_url: `${SITE}/${series.id}`,
        rate_operations: operation,
        note: rate?.note ?? list?.summary ?? null,
      };
      const key = JSON.stringify({ ...row, rate_operations: null });
      const same = rows.get(key);
      if (same) same.row.rate_operations += `|${operation}`;
      else
        rows.set(key, {
          row,
          tier: route.deploymentId.match(/-(developer|ultra|account-enabled)\b/)?.[1] ?? null,
          terms: [list?.summary, ...(list?.conditions ?? []), rate?.note].filter(Boolean).join(' '),
        });
    }
  }
  // `rates` holds the prices OpenGen bills by. Stop if one differs from the published list.
  for (const rate of route.rates) {
    const found = [...rows.values()].some(
      ({ row }) =>
        row.price_usd_micros === rate.usdMicros &&
        row.unit === rate.unit &&
        row.resolution.toLowerCase() === rate.resolution.toLowerCase() &&
        (!rate.operation || row.rate_operations.split('|').includes(rate.operation)),
    );
    if (!found) throw new Error(`${route.routeId}: ${JSON.stringify(rate)} is not a listed price`);
  }
  return [...rows.values()];
}

const usd = (micros) => {
  const [whole, decimals] = (micros / 1e6).toFixed(6).split('.');
  return `$${whole}.${decimals.replace(/0+$/, '').padEnd(2, '0')}`;
};
const unique = (rows, column) => [...new Set(rows.map((row) => row[column]))];
const group = (items, key) => {
  const groups = new Map();
  for (const item of items) groups.set(key(item), [...(groups.get(key(item)) ?? []), item]);
  return groups;
};

/**
 * The widest gap for each model between suppliers that sell the same thing: one text-only
 * operation, resolution, quality and unit. Leaves out estimates, supplier-chosen ("auto")
 * quality, special account tiers, mainland-China tariffs, prices with a minimum charge or
 * rounding, and speech, because suppliers do not count characters the same way.
 */
function spreads(entries) {
  const comparable = entries.flatMap((entry) => {
    const { row, tier, terms } = entry;
    const operation = row.rate_operations.split('|').find((name) => name.startsWith('text-to-'));
    const skip =
      !operation || row.price_usd_micros === null || row.approximate || row.quality === 'auto' ||
      row.unit === 'character-1k' ||
      NOT_COMPARABLE.has(`${row.model_id} ${row.resolution}`) ||
      row.processing_scope === 'mainland-china' || tier || /\bminimum\b|rounded up/i.test(terms);
    return skip ? [] : [{ ...entry, operation }];
  });
  const widest = new Map();
  const key = ({ row, operation }) =>
    [row.model_id, operation, row.resolution.toLowerCase(), row.quality, row.unit].join('|');
  for (const offers of group(comparable, key).values()) {
    offers.sort((a, b) => a.row.price_usd_micros - b.row.price_usd_micros);
    const low = offers.filter((o) => o.row.price_usd_micros === offers[0].row.price_usd_micros);
    const high = offers.filter((o) => o.row.price_usd_micros === offers.at(-1).row.price_usd_micros);
    const spread = 1 - low[0].row.price_usd_micros / high[0].row.price_usd_micros;
    const { model_id } = low[0].row;
    if (spread > (widest.get(model_id)?.spread ?? 0)) widest.set(model_id, { spread, low, high });
  }
  return [...widest.values()].sort((a, b) => b.spread - a.spread).slice(0, SPREAD_ROWS);
}

const offerCell = (offers) => {
  const suppliers = offers.map(({ row }) =>
    row.endpoint_region === 'undisclosed'
      ? row.provider_name
      : `${row.provider_name} ${row.endpoint_region}`,
  );
  return `${suppliers.join(', ')} (${usd(offers[0].row.price_usd_micros)}/${offers[0].row.unit})`;
};

const spreadTable = (list) => [
  '| Model | Same request | Lowest listed price | Highest listed price | Spread |',
  '| :--- | :--- | :--- | :--- | :---: |',
  ...list.map(({ spread, low, high }) => {
    const { row, operation } = low[0];
    const request = [operation, row.resolution, row.quality].filter(Boolean).join(' / ');
    return `| [${row.model_name}](${row.opengen_url}) | ${request} | ${offerCell(low)} | ${offerCell(high)} | **${Math.round(spread * 100)}%** |`;
  }),
];

/** The lowest price in each unit, with the settings and supplier it is for. */
function lowestPrices(entries) {
  const priced = entries.filter(({ row }) => row.price_usd_micros !== null);
  return [...group(priced, ({ row }) => row.unit).values()]
    .map((offers) => {
      const { row, tier } = offers.reduce((best, offer) =>
        offer.row.price_usd_micros < best.row.price_usd_micros ? offer : best,
      );
      const only = row.rate_operations === row.operations ? [] : row.rate_operations.split('|');
      const settings = [row.resolution, row.quality, ...only].filter(Boolean).join(', ');
      const supplier = `${row.provider_name}${tier ? ` ${tier} tier` : ''}`;
      return `${row.approximate ? '~' : ''}${usd(row.price_usd_micros)} / ${row.unit}${settings ? ` (${settings})` : ''}, ${supplier}`;
    })
    .join('; ');
}

const seriesTable = (entries) => [
  '| Series | Modality | Variants | Suppliers | Routes | Lowest listed price |',
  '| :--- | :---: | :---: | :--- | :---: | :--- |',
  ...[...group(entries, ({ row }) => row.series_id).values()].map((items) => {
    const rows = items.map(({ row }) => row);
    const names = unique(rows, 'provider_name');
    const suppliers = `${names.length} (${names.slice(0, 4).join(', ')}${names.length > 4 ? '…' : ''})`;
    return `| [${rows[0].series_name}](${rows[0].opengen_url}) | ${rows[0].modality} | ${unique(rows, 'model_id').length} | ${suppliers} | ${unique(rows, 'route_id').length} | ${lowestPrices(items)} |`;
  }),
];

function coverage(rows, date) {
  const models = (modality) =>
    unique(rows.filter((row) => row.modality === modality), 'model_id').length;
  const routes = unique(rows, 'route_id').length;
  const priced = unique(rows.filter((row) => row.price_usd_micros !== null), 'route_id').length;
  const regions = unique(rows, 'endpoint_region').filter((region) => region !== 'undisclosed');
  const unknown = rows.filter((row) => row.price_usd_micros === null).length;
  return [
    `- **Coverage (snapshot: ${date}):** ${unique(rows, 'series_id').length} model series, ${unique(rows, 'model_id').length} exact variants with a route (${models('image')} image, ${models('video')} video, ${models('audio')} audio), ${routes} serving routes (${priced} with a listed USD price, ${routes - priced} without), ${unique(rows, 'provider_id').length} suppliers and ${regions.length} named endpoint regions, in ${rows.length} rows. ${unknown} rows are operations without a listed price.`,
  ];
}

const csvCell = (value) => {
  const text = value === null ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const { data: routes } = await get('/v1/pricing');
const seriesByModel = new Map(
  await Promise.all(
    [...new Set(routes.map((route) => route.modelId))].map(async (id) => {
      const { series } = await get(`/v1/models/${id}`);
      if (!series?.id || !series.name) throw new Error(`${id} has no series`);
      return [id, series];
    }),
  ),
);
const entries = routes.flatMap((route) => routeRows(route, seriesByModel.get(route.modelId)));
const rows = entries.map(({ row }) => row);
if (!rows.length) throw new Error('The live price list is empty');
if (Object.keys(rows[0]).join() !== COLUMNS.join()) throw new Error('Columns changed');

const table = spreads(entries);
const date = new Date().toISOString().slice(0, 10);
const generated = { coverage: coverage(rows, date), spread: spreadTable(table), series: seriesTable(entries) };
let readme = await readFile(file('README.md'), 'utf8');
for (const [name, lines] of Object.entries(generated)) {
  const block = new RegExp(`(<!-- ${name}:start -->\n)[^]*?(<!-- ${name}:end -->)`);
  if (!block.test(readme)) throw new Error(`README.md has no ${name} block`);
  readme = readme.replace(block, (_, start, end) => `${start}${lines.join('\n')}\n${end}`);
}

const csv = [COLUMNS, ...rows.map((row) => COLUMNS.map((column) => row[column]))];
await writeFile(file('pricing.csv'), csv.map((line) => `${line.map(csvCell).join(',')}\n`).join(''));
await writeFile(file('pricing.json'), `${JSON.stringify(rows, null, 2)}\n`);
await writeFile(file('pricing.jsonl'), rows.map((row) => `${JSON.stringify(row)}\n`).join(''));
await writeFile(file('README.md'), readme);

console.log(generated.coverage[0]);
console.log('\nRead the terms behind each spread row before you publish it:');
for (const { low, high } of table)
  for (const { row, terms } of [...low, ...high])
    console.log(`- ${row.route_id} ${row.resolution} ${row.quality ?? ''} ${usd(row.price_usd_micros)}: ${terms}`);
