import { asset } from '../assets';
export interface Card { id: string; name: string; sub: string; price?: string; ready?: boolean; picture?: string; /** Wall colour behind the shop's own logo. */ sign?: string }
const open = { ready: true };
export const levels: { id: 'mala' | 'dessert' | 'rice'; name: string; cards: Card[] }[] = [
  { id: 'mala', name: 'Mala', cards: [
    { id: 'hot-hideout', name: 'A Hot Hideout', sub: 'KINEX', price: 'S$3.25 / 100 g', ...open, picture: asset('card-hideout.webp'), sign: '#131214' },
    { id: 'yang-guo-fu', name: 'Yang Guo Fu', sub: 'Bugis+', price: 'S$2.88 / 100 g', ...open, picture: asset('card-yangguofu.webp'), sign: '#ffffff' },
    { id: 'gong-yuan', name: 'Gong Yuan', sub: 'AMK Hub', price: 'S$3.28 / 100 g', ...open, picture: asset('card-gongyuan.webp'), sign: '#6b665e' },
    { id: 'zhang-liang', name: 'Zhang Liang', sub: 'Bugis Junction', price: 'S$2.98 / 100 g', ...open, picture: asset('card-zhangliang.webp'), sign: '#ffffff' },
    { id: 'piao-xiang', name: 'Piao Xiang Mala', sub: '313@somerset', price: 'S$2.90 / 100 g', ...open, picture: asset('card-piaoxiang.webp'), sign: '#c8132c' }, 
    { id: 'ocd', name: 'OCD Malahotpot', sub: '321 Clementi', price: 'S$2.88 / 100 g', ...open, picture: asset('card-ocd.webp'), sign: '#e5521f' }] },
  { id: 'dessert', name: 'Dessert', cards: [
    { id: 'yo-chi', name: 'Yo-Chi', sub: 'Orchard Central', price: 'S$3.50 / 100 g', ...open, picture: asset('card-yochi.webp'), sign: '#ffffff' },
    { id: 'sogurt', name: 'Sogurt', sub: 'One Holland Village', price: 'S$3.60 / 100 g', ...open, picture: asset('card-sogurt.webp'), sign: '#b4482c' },
    { id: 'ah-cai', name: 'Ah Cai', sub: '*SCAPE', price: 'S$3.68 / 100 g', ...open, picture: asset('card-ahcai.webp'), sign: '#ffffff' },
    { id: 'yogeek', name: 'Yogeek', sub: 'Haji Lane', price: 'S$4.50 / 100 g', ...open, picture: asset('card-yogeek.webp'), sign: '#ffffff' }] },
  { id: 'rice', name: 'Economy Rice', cards: [{ id: 'hundred-grains', name: 'Hundred Grains', sub: 'Alexandra Retail Centre' }] },
];
