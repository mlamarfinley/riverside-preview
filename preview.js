/* Preview only: stands in for the server. Forms send nothing. */
{
function judge(match) {
  const g = match?.geographies;
  const county = g?.Counties?.[0]?.GEOID;
  if (!county) return 'ask';
  if (county !== '13115') return 'far';
  const city = g['Incorporated Places']?.[0]?.NAME;
  if (!city) return 'yes';
  return city === 'Rome city' ? 'city' : 'ask';
}
const say = (body, status = 200) => new Response(JSON.stringify(body), { status });
const find = (street, zip) => new Promise((done, fail) => {
  const name = 'found' + Date.now(), s = document.createElement('script'), end = (f, v) => { clearTimeout(t); s.remove(); delete window[name]; f(v); }, t = setTimeout(() => end(fail), 12000);
  window[name] = (j) => end(done, j); s.onerror = () => end(fail);
  s.src = 'https://geocoding.geo.census.gov/geocoder/geographies/address?' + new URLSearchParams({ street, zip, benchmark: 'Public_AR_Current', vintage: 'Current_Current', layers: 'all', format: 'jsonp', callback: name });
  document.head.append(s);
});
window.fetch = async (url, init) => {
  if (url === '/api/request') return say({ ok: true });
  if (url !== '/api/check-address') return say({}, 503);
  const { street, zip } = JSON.parse(init.body);
  const answers = new Set((await find(street, zip)).result.addressMatches.map(judge));
  return say({ answer: answers.size === 1 ? [...answers][0] : 'ask' });
};
}
