import type { APIRoute } from 'astro';
import fs from 'node:fs';
import path from 'node:path';

// public/portfolio-manager/funds/ 에 올린 운용 기간 파일(예: 2026.json)을 모아 목록을 만듭니다.
// 자산운용 프로그램의 방문자 화면이 이 목록으로 "운용 기간" 선택 칸을 그립니다.
export const GET: APIRoute = () => {
  const dir = path.join(process.cwd(), 'public', 'portfolio-manager', 'funds');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.json')) : [];
  const list = files
    .map((file) => {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf-8'));
        const fund = data?.fund ?? {};
        const code = file.replace(/\.json$/i, '');
        return {
          code,
          file: `funds/${encodeURIComponent(file)}`,
          label: `${code} 운용`,
          name: String(fund.name ?? ''),
          startDate: String(fund.startDate ?? ''),
          endDate: String(fund.endDate ?? ''),
          closed: Boolean(fund.closed),
        };
      } catch {
        console.warn(`[자산운용] ${file} 파일을 읽지 못했습니다. JSON 형식을 확인하세요.`);
        return null;
      }
    })
    .filter((x) => x !== null)
    .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || '') || b.code.localeCompare(a.code));
  return new Response(JSON.stringify(list), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
