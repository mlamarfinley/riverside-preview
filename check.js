{
const out = document.getElementById('out'), rows = [];
const add = (k, v) => rows.push([k, String(v)]);
const ua = navigator.userAgent, ios = ua.match(/OS (\d+[_\d]*) like Mac/), and = ua.match(/Android [\d.]+/);
add('Page script', 'Running');
add('This copy was made', out.dataset.built + ' Eastern');
add('Reduce Motion on this phone', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'ON: the site holds the garbage can scene still on purpose' : 'Off');
add('Phone', ios ? 'iPhone or iPad, iOS ' + ios[1].replaceAll('_', '.') : and ? and[0] : 'Not a phone, or unknown');
add('Browser', /CriOS|Chrome/.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Instagram|FBAN|FBAV/.test(ua) ? 'Inside Instagram or Facebook' : /Safari/.test(ua) ? 'Safari' : 'Inside another app');
add('Screen', innerWidth + ' x ' + innerHeight + ', touch: ' + (matchMedia('(pointer: coarse)').matches ? 'yes' : 'no'));
add('Newer page features', ['svh units:' + CSS.supports('height', '1svh'), 'container sizes:' + CSS.supports('width', '1cqw'), 'sticky:' + CSS.supports('position', 'sticky')].join(', '));
add('Scrolling seen by the page', 'Scroll this page a little…');
const draw = () => out.replaceChildren(...rows.flatMap(([k, v]) => [Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v })]));
draw();
document.body.append(Object.assign(document.createElement('div'), { className: 'long' }));
let n = 0; addEventListener('scroll', () => { n += 1; rows[rows.length - 1][1] = 'Yes, ' + n + ' times'; draw(); }, { passive: true });
}
