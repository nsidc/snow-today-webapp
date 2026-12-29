const loadUrls = () => {
  jest.resetModules();
  return jest.requireActual<typeof import('../dataServer')>('../dataServer');
};

afterEach(() => {
  document.body.replaceChildren();
});

test('uses the production API when the container is absent', () => {
  expect(loadUrls().dataServerUrl).toBe('https://nsidc.org/api/snow-today');
});

test('ignores an empty API override', () => {
  document.body.innerHTML = '<div id="snow-today-webapp-appcontainer" data-api-url="  "></div>';
  expect(loadUrls().dataServerUrl).toBe('https://nsidc.org/api/snow-today');
});

test.each(['https://qa.example.org/api/', '/api/snow-today'])(
  'uses the configured base %s for all data products',
  (url) => {
    const container = document.createElement('div');
    container.id = 'snow-today-webapp-appcontainer';
    container.dataset.apiUrl = ` ${url} `;
    document.body.append(container);

    const urls = loadUrls();
    const base = url.replace(/\/$/, '');
    expect(urls.colormapsIndexUrl).toBe(`${base}/common/colormaps.json`);
    expect(urls.regionsIndexUrl).toBe(`${base}/snow-surface-properties/regions/root.json`);
    expect(urls.swePointsUrl).toBe(`${base}/snow-water-equivalent/points/swe.json`);
    expect(urls.historicSspDataUrl).toBe(`${base}/historic/snow-surface-properties`);
  },
);
