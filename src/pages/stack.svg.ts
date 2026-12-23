import { icons } from '@iconify-json/simple-icons';
import { tools } from '../data/ecosystem';

export function GET() {
  const symbols = tools.map(([id]) => '<symbol viewBox="0 0 24 24" id="' + id + '">' + icons.icons[id].body + '</symbol>');
  return new Response('<svg xmlns="http://www.w3.org/2000/svg">' + symbols.join('') + '</svg>', {
    headers: { 'Content-Type': 'image/svg+xml' },
  });
}
