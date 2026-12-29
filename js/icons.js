// Line icons on a 24 x 24 grid, drawn for this app.
const PATHS = {
  home: 'M3 11l9-7 9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6',
  check: 'M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 9 2.200c0 3.300-2 6.800-9 11.800zM6 12h3l1.500-3 3 5.500 1.500-2.500h3',
  learn: 'M12 6.500C10 5 7 4.500 3 5v13.500c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500V5c-4-.5-7 0-9 1.500zM12 6.500V20',
  care: 'M12 21.500c5-5.500 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6.500 7 12zM12 6.500v6M9 9.500h6',
  family: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 2.500-6 6.500-6s6.500 2 6.500 6M16 4.500a3.300 3.300 0 0 1 0 6.200M18 14.500c2.300.8 3.500 2.600 3.500 5.500',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8 3.500V8M16 3.500V8',
  chart: 'M4 4v16h16M8.500 16v-4M12.500 16V8M16.500 16v-6',
  cover: 'M12 3l8 3v5.5c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.5V6zM12 8.5v6M9 11.5h6',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2',
  mail: 'M3.5 6h17v12.5h-17zM3.5 7l8.5 6.500L20.500 7',
  phone: 'M7 3.500h10v17H7zM10.500 17.500h3',
  chat: 'M4 5h16v11.500h-9L6.500 20v-3.500H4z',
  go: 'M9 5l7 7-7 7',
  alert: 'M12 4L2.500 20h19zM12 10v4.500M12 17v.5',
};
export function icon(name) {
  const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('d', PATHS[name]); svg.append(path);
  return svg;
}
