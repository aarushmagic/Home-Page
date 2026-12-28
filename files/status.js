'use strict';

// The same text is available on hover, keyboard focus and tap. Network data
// lives only in this page and never goes into storage or analytics events.
(() => {
  function describe(button, value) {
    button.dataset.tip = value;
    button.setAttribute('aria-label', value);
  }
  function displayBattery(battery) {
    const percent = Math.round(battery.level * 100);
    const text = percent+'% · '+(battery.charging ? (percent === 100 ? 'Fully charged' : 'Charging') : 'On battery');
    $('#charge').textContent = text;
    describe($('#battery'), 'Battery · '+text);
    $('#capacity').value = percent;
    $('#capacity').hidden = false;
    const bars = [5,8,11,14,17].slice(0,Math.round(percent / 20));
    $('#battery path').setAttribute('d',paths.battery.split('M5')[0]+bars.map(x=>'M'+x+' 9v6').join(''));
  }
  async function connectBattery() {
    try {
      const battery = await navigator.getBattery();
      const update = () => displayBattery(battery);
      battery.addEventListener('levelchange',update);
      battery.addEventListener('chargingchange',update);
      update();
    } catch {
      $('#charge').textContent = 'This browser doesn’t provide a battery reading.';
      describe($('#battery'),'Battery · Unavailable in this browser');
      $('#battery path').setAttribute('d',paths.battery.split('M5')[0]+'M4 3l15 18');
    }
  }

  function displayNetwork(ip, city) {
    $('#online').textContent = navigator.onLine ? 'Connected' : 'Offline';
    $('#ip').textContent = 'Public IP · '+ip;
    $('#place').textContent = city;
    describe($('#network'),$('#ip').textContent);
    describe($('[data-panel="location"]'),'Approximate location · '+city);
  }
  async function lookup(url) {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(5000), credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer'
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (!data.ip) throw Error();
    return data;
  }
  let request = 0;
  async function updateNetwork() {
    const id = ++request;
    $('#network').classList.toggle('offline', !navigator.onLine);
    $('#refresh').disabled = false;
    if (!navigator.onLine) return displayNetwork('Offline','Offline');
    $('#refresh').disabled = true;
    displayNetwork('Checking…','Checking…');
    let info;
    try {
      info = await lookup('https://get.geojs.io/v1/ip/geo.json');
    } catch {
      if (id !== request) return;
      info = await lookup('https://api64.ipify.org?format=json').catch(() => ({}));
    }
    if (id !== request) return;
    const city = [...new Set([info.city,info.region,info.country].filter(Boolean))].join(', ');
    displayNetwork(info.ip || 'Unavailable', city || 'Location unavailable for this network.');
    $('#refresh').disabled = false;
  }
  $('#zone').textContent = 'Time zone · '+Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll('_',' ');
  $('#refresh').onclick = updateNetwork;
  window.addEventListener('offline',updateNetwork);
  window.addEventListener('online',updateNetwork);
  connectBattery();
  updateNetwork();
})();
