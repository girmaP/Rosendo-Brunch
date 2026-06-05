import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}','./lib/**/*.{ts,tsx}'], theme: { extend: { colors: { olive:'#556B2F', oliveDark:'#152113', gold:'#B08D2F', cream:'#F7F3ED', ivory:'#FCFAF7', ink:'#2E2A26' }, fontFamily: { serif:['var(--font-serif)','serif'], sans:['var(--font-sans)','Inter','sans-serif'] }, boxShadow:{premium:'0 18px 55px rgba(46,42,38,.08)', soft:'0 10px 35px rgba(85,107,47,.12)'} } }, plugins: [] };
export default config;
